import { GreenGoal } from '../models/GreenGoal.js';
import { WeeklyChallenge } from '../models/WeeklyChallenge.js';
import { Achievement } from '../models/Achievement.js';
import { ScoreEvent } from '../models/ScoreEvent.js';
import { POINTS_TABLE, awardGreenPoints } from '../utils/scoreService.js';

export async function listMyGoals(req, res, next) {
  try {
    const goals = await GreenGoal.find({ userId: req.user._id }).sort({ status: 1, createdAt: -1 }).lean();
    res.json({ goals });
  } catch (err) {
    next(err);
  }
}

export async function createGoal(req, res, next) {
  try {
    const { title, description, category, targetValue, unit, frequency } = req.body;
    const goal = await GreenGoal.create({
      userId: req.user._id,
      title,
      description,
      category,
      targetValue,
      unit: unit || 'actions',
      frequency: frequency || 'weekly'
    });
    res.status(201).json({ goal });
  } catch (err) {
    next(err);
  }
}

export async function updateGoalProgress(req, res, next) {
  try {
    const goal = await GreenGoal.findOne({ _id: req.params.id, userId: req.user._id });
    if (!goal) {
      return res.status(404).json({ error: 'Green goal not found' });
    }

    const { incrementBy, currentValue, markComplete } = req.body;
    if (markComplete) {
      goal.currentValue = goal.targetValue;
    } else if (typeof incrementBy === 'number') {
      goal.currentValue = Math.min(goal.targetValue, Math.max(0, goal.currentValue + incrementBy));
    } else if (typeof currentValue === 'number') {
      goal.currentValue = Math.min(goal.targetValue, Math.max(0, currentValue));
    }

    let pointsResult = null;
    if (goal.currentValue >= goal.targetValue && goal.status !== 'completed') {
      goal.status = 'completed';
      goal.completedAt = new Date();
      pointsResult = await awardGreenPoints({
        userId: req.user._id,
        actionType: 'goal_completed',
        referenceId: goal._id.toString(),
        points: POINTS_TABLE.goal_completed,
        country: req.user.country,
        description: `Completed goal: ${goal.title}`
      });
      if (pointsResult.awarded) {
        goal.pointsAwarded = pointsResult.pointsAdded;
      }
    }

    await goal.save();
    res.json({ goal, pointsResult });
  } catch (err) {
    next(err);
  }
}

export async function deleteGoal(req, res, next) {
  try {
    const deleted = await GreenGoal.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!deleted) {
      return res.status(404).json({ error: 'Goal not found' });
    }
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
}

export async function listWeeklyChallenges(req, res, next) {
  try {
    const challenges = await WeeklyChallenge.find({ isActive: true }).sort({ endDate: 1 }).lean();
    const userIdStr = req.user?._id?.toString();

    const formatted = challenges.map((ch) => ({
      ...ch,
      participantsCount: ch.participants?.length || 0,
      completionsCount: ch.completions?.length || 0,
      joined: userIdStr ? (ch.participants || []).some((id) => id.toString() === userIdStr) : false,
      completed: userIdStr ? (ch.completions || []).some((c) => c.userId?.toString() === userIdStr) : false
    }));

    res.json({ challenges: formatted });
  } catch (err) {
    next(err);
  }
}

export async function joinWeeklyChallenge(req, res, next) {
  try {
    const challenge = await WeeklyChallenge.findById(req.params.id);
    if (!challenge || !challenge.isActive) {
      return res.status(404).json({ error: 'Active challenge not found' });
    }

    const alreadyJoined = challenge.participants.some((id) => id.toString() === req.user._id.toString());
    if (!alreadyJoined) {
      challenge.participants.push(req.user._id);
      await challenge.save();
    }

    res.json({ joined: true, participantsCount: challenge.participants.length });
  } catch (err) {
    next(err);
  }
}

export async function completeWeeklyChallenge(req, res, next) {
  try {
    const challenge = await WeeklyChallenge.findById(req.params.id);
    if (!challenge || !challenge.isActive) {
      return res.status(404).json({ error: 'Active challenge not found' });
    }

    const alreadyCompleted = challenge.completions.some((c) => c.userId.toString() === req.user._id.toString());
    if (alreadyCompleted) {
      return res.status(409).json({ error: 'You have already completed this weekly challenge' });
    }

    if (!challenge.participants.some((id) => id.toString() === req.user._id.toString())) {
      challenge.participants.push(req.user._id);
    }

    challenge.completions.push({
      userId: req.user._id,
      note: req.body.note || ''
    });
    await challenge.save();

    const pointsResult = await awardGreenPoints({
      userId: req.user._id,
      actionType: 'challenge_completed',
      referenceId: challenge._id.toString(),
      points: challenge.pointsReward,
      country: req.user.country,
      description: `Completed challenge: ${challenge.title}`
    });

    res.json({ completed: true, pointsResult });
  } catch (err) {
    next(err);
  }
}

export async function getMyAchievementsAndScoreHistory(req, res, next) {
  try {
    const [catalog, history] = await Promise.all([
      Achievement.find().sort({ criteriaValue: 1 }).lean(),
      ScoreEvent.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(30).lean()
    ]);

    const unlockedMap = new Map(
      (req.user.unlockedAchievements || []).map((a) => [a.slug, a.unlockedAt])
    );

    const achievements = catalog.map((ach) => ({
      ...ach,
      unlocked: unlockedMap.has(ach.slug),
      unlockedAt: unlockedMap.get(ach.slug) || null
    }));

    res.json({
      greenScore: req.user.greenScore,
      scoreDisclaimer:
        'Green Score represents platform participation points earned from goals, pledges, challenges, and verified contributions—not scientifically audited carbon offsets.',
      achievements,
      scoreHistory: history
    });
  } catch (err) {
    next(err);
  }
}

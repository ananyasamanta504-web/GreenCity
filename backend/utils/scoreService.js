import { ScoreEvent } from '../models/ScoreEvent.js';
import { User } from '../models/User.js';
import { Achievement } from '../models/Achievement.js';
import { GreenGoal } from '../models/GreenGoal.js';
import { Pledge } from '../models/Pledge.js';
import { GreenLocation } from '../models/GreenLocation.js';
import { WeeklyChallenge } from '../models/WeeklyChallenge.js';

export const POINTS_TABLE = {
  goal_completed: 25,
  pledge_created: 15,
  location_verified: 30,
  drive_joined: 20
};

/**
 * Awards participation Green Score points idempotently using ScoreEvent unique constraint.
 * Clearly represents platform participation points, not verified physical carbon offsets.
 */
export async function awardGreenPoints({ userId, actionType, referenceId, points, country = '', description = '' }) {
  if (!userId || !actionType || !referenceId || !points) return { awarded: false, pointsAdded: 0 };

  try {
    await ScoreEvent.create({
      userId,
      actionType,
      referenceId: String(referenceId),
      points,
      country,
      description
    });
  } catch (err) {
    // Duplicate key => already rewarded; prevent duplicate points!
    if (err.code === 11000) {
      return { awarded: false, pointsAdded: 0, duplicatePrevented: true };
    }
    throw err;
  }

  const updatedUser = await User.findByIdAndUpdate(
    userId,
    { $inc: { greenScore: points } },
    { new: true }
  );

  if (updatedUser) {
    await syncUserAchievements(updatedUser);
  }

  return { awarded: true, pointsAdded: points, newScore: updatedUser?.greenScore ?? 0 };
}

export async function syncUserAchievements(user) {
  const achievements = await Achievement.find().lean();
  if (!achievements.length) return [];

  const unlockedSet = new Set((user.unlockedAchievements || []).map((a) => a.slug));
  const [goalsCompleted, pledgesMade, locationsVerified, challengesCompleted] = await Promise.all([
    GreenGoal.countDocuments({ userId: user._id, status: 'completed' }),
    Pledge.countDocuments({ userId: user._id }),
    GreenLocation.countDocuments({ submittedBy: user._id, verificationStatus: 'verified' }),
    WeeklyChallenge.countDocuments({ 'completions.userId': user._id })
  ]);

  const metrics = {
    score_threshold: user.greenScore || 0,
    goals_completed: goalsCompleted,
    pledges_made: pledgesMade,
    locations_suggested: locationsVerified,
    challenges_completed: challengesCompleted
  };

  const newlyUnlocked = [];
  for (const ach of achievements) {
    if (unlockedSet.has(ach.slug)) continue;
    const currentVal = metrics[ach.criteriaType] || 0;
    if (currentVal >= ach.criteriaValue) {
      newlyUnlocked.push({ slug: ach.slug, unlockedAt: new Date() });
    }
  }

  if (newlyUnlocked.length > 0) {
    await User.findByIdAndUpdate(user._id, {
      $push: { unlockedAchievements: { $each: newlyUnlocked } }
    });
  }

  return newlyUnlocked;
}

import { Pledge } from '../models/Pledge.js';
import { PlantationDrive } from '../models/PlantationDrive.js';
import { User } from '../models/User.js';
import { ScoreEvent } from '../models/ScoreEvent.js';
import { ContentReport } from '../models/ContentReport.js';
import { ContactMessage } from '../models/ContactMessage.js';
import { POINTS_TABLE, awardGreenPoints } from '../utils/scoreService.js';

function toPrivacySafeDisplayName(fullName = '') {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'Global Citizen';
  if (parts.length === 1) return parts[0].slice(0, 18);
  return `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}.`;
}

export async function listPledgesAndStats(req, res, next) {
  try {
    const { country, category } = req.query;
    const filter = { status: 'active' };
    if (country) filter.country = new RegExp(`^${country.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
    if (category && category !== 'all') filter.category = category;

    const [recentPledges, byCountry, byCategory, totalCount, demoCount] = await Promise.all([
      Pledge.find(filter)
        .select('publicDisplayName category statement country countryCode city isDemo createdAt')
        .sort({ createdAt: -1 })
        .limit(30)
        .lean(),
      Pledge.aggregate([
        { $match: { status: 'active' } },
        { $group: { _id: '$country', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 12 }
      ]),
      Pledge.aggregate([
        { $match: { status: 'active' } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      Pledge.countDocuments({ status: 'active' }),
      Pledge.countDocuments({ status: 'active', isDemo: true })
    ]);

    res.json({
      totalPledges: totalCount,
      verifiedUserPledges: totalCount - demoCount,
      demoPledges: demoCount,
      recentPledges,
      countryStats: byCountry.map((r) => ({ country: r._id, count: r.count })),
      categoryStats: byCategory.map((r) => ({ category: r._id, count: r.count }))
    });
  } catch (err) {
    next(err);
  }
}

export async function createPledge(req, res, next) {
  try {
    const { category, statement, country, countryCode = '', city = '', displayName } = req.body;

    const publicDisplayName = req.user
      ? toPrivacySafeDisplayName(req.user.fullName)
      : toPrivacySafeDisplayName(displayName || 'Global Supporter');

    const pledge = await Pledge.create({
      userId: req.user?._id || null,
      publicDisplayName,
      category,
      statement,
      country: country || req.user?.country || 'Global',
      countryCode: (countryCode || req.user?.countryCode || '').toUpperCase(),
      city: city || req.user?.city || ''
    });

    let pointsResult = null;
    if (req.user) {
      pointsResult = await awardGreenPoints({
        userId: req.user._id,
        actionType: 'pledge_created',
        referenceId: pledge._id.toString(),
        points: POINTS_TABLE.pledge_created,
        country: req.user.country,
        description: `Signed pledge: ${category}`
      });
      if (pointsResult.awarded) {
        pledge.pointsAwarded = pointsResult.pointsAdded;
        await pledge.save();
      }
    }

    res.status(201).json({
      pledge: {
        _id: pledge._id,
        publicDisplayName: pledge.publicDisplayName,
        category: pledge.category,
        statement: pledge.statement,
        country: pledge.country,
        countryCode: pledge.countryCode,
        city: pledge.city,
        createdAt: pledge.createdAt
      },
      pointsResult
    });
  } catch (err) {
    next(err);
  }
}

export async function getLeaderboard(req, res, next) {
  try {
    const { period = 'all', country = '' } = req.query;
    const countryRegex = country ? new RegExp(`^${country.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') : null;

    if (period === 'weekly' || period === 'monthly') {
      const days = period === 'weekly' ? 7 : 30;
      const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
      const matchStage = { createdAt: { $gte: since } };
      if (countryRegex) matchStage.country = countryRegex;

      const aggregated = await ScoreEvent.aggregate([
        { $match: matchStage },
        { $group: { _id: '$userId', periodScore: { $sum: '$points' } } },
        { $sort: { periodScore: -1 } },
        { $limit: 25 },
        {
          $lookup: {
            from: 'users',
            localField: '_id',
            foreignField: '_id',
            as: 'user'
          }
        },
        { $unwind: '$user' },
        { $match: { 'user.isActive': true } }
      ]);

      const entries = aggregated.map((item, idx) => ({
        rank: idx + 1,
        displayName: toPrivacySafeDisplayName(item.user.fullName),
        country: item.user.country,
        city: item.user.city,
        score: item.periodScore,
        badgesCount: item.user.unlockedAchievements?.length || 0
      }));

      return res.json({ period, country: country || 'Global', entries });
    }

    const userFilter = { isActive: true, greenScore: { $gt: 0 } };
    if (countryRegex) userFilter.country = countryRegex;

    const users = await User.find(userFilter)
      .select('fullName country city greenScore unlockedAchievements')
      .sort({ greenScore: -1 })
      .limit(25)
      .lean();

    const entries = users.map((u, idx) => ({
      rank: idx + 1,
      displayName: toPrivacySafeDisplayName(u.fullName),
      country: u.country,
      city: u.city,
      score: u.greenScore,
      badgesCount: u.unlockedAchievements?.length || 0
    }));

    res.json({ period: 'all', country: country || 'Global', entries });
  } catch (err) {
    next(err);
  }
}

export async function listPlantationDrives(req, res, next) {
  try {
    const { country } = req.query;
    const filter = {};
    if (country) {
      filter.country = new RegExp(`^${country.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
    }
    const drives = await PlantationDrive.find(filter).sort({ eventDate: 1 }).limit(50).lean();
    const userIdStr = req.user?._id?.toString();
    res.json({
      drives: drives.map((d) => ({
        ...d,
        participantsCount: d.participants?.length || 0,
        joined: userIdStr ? (d.participants || []).some((id) => id.toString() === userIdStr) : false
      }))
    });
  } catch (err) {
    next(err);
  }
}

export async function joinPlantationDrive(req, res, next) {
  try {
    const drive = await PlantationDrive.findById(req.params.id);
    if (!drive) {
      return res.status(404).json({ error: 'Plantation drive not found' });
    }
    const alreadyJoined = drive.participants.some((id) => id.toString() === req.user._id.toString());
    if (!alreadyJoined) {
      drive.participants.push(req.user._id);
      await drive.save();
    }

    const pointsResult = await awardGreenPoints({
      userId: req.user._id,
      actionType: 'drive_joined',
      referenceId: drive._id.toString(),
      points: POINTS_TABLE.drive_joined,
      country: req.user.country,
      description: `Joined plantation drive: ${drive.title}`
    });

    res.json({
      joined: true,
      participantsCount: drive.participants.length,
      pointsResult
    });
  } catch (err) {
    next(err);
  }
}

export async function submitContentReport(req, res, next) {
  try {
    const { targetType, targetId, reason } = req.body;
    const report = await ContentReport.create({
      targetType,
      targetId,
      reason,
      reportedBy: req.user?._id || null
    });
    res.status(201).json({ report, message: 'Report submitted for administrator review.' });
  } catch (err) {
    next(err);
  }
}

export async function submitContactMessage(req, res, next) {
  try {
    const { name, email, country, subject, message } = req.body;
    const saved = await ContactMessage.create({ name, email, country, subject, message });
    res.status(201).json({
      id: saved._id,
      message: 'Your message has been received by the GreenCity team.'
    });
  } catch (err) {
    next(err);
  }
}

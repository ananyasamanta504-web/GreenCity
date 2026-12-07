import { User } from '../models/User.js';
import { GreenLocation } from '../models/GreenLocation.js';
import { PlantationDrive } from '../models/PlantationDrive.js';
import { WeeklyChallenge } from '../models/WeeklyChallenge.js';
import { Pledge } from '../models/Pledge.js';
import { CarbonCalculation } from '../models/CarbonCalculation.js';
import { ContentReport } from '../models/ContentReport.js';
import { ContactMessage } from '../models/ContactMessage.js';
import { POINTS_TABLE, awardGreenPoints } from '../utils/scoreService.js';

export async function getAdminAnalytics(req, res, next) {
  try {
    const [
      totalUsers,
      totalCalculations,
      totalPledges,
      pendingLocations,
      verifiedLocations,
      totalDrives,
      activeChallenges,
      openReports,
      newMessages,
      countriesList
    ] = await Promise.all([
      User.countDocuments(),
      CarbonCalculation.countDocuments(),
      Pledge.countDocuments({ status: 'active' }),
      GreenLocation.countDocuments({ verificationStatus: 'community_pending' }),
      GreenLocation.countDocuments({ verificationStatus: 'verified' }),
      PlantationDrive.countDocuments(),
      WeeklyChallenge.countDocuments({ isActive: true }),
      ContentReport.countDocuments({ status: 'open' }),
      ContactMessage.countDocuments({ status: 'new' }),
      User.distinct('country')
    ]);

    res.json({
      analytics: {
        totalUsers,
        countriesRepresented: countriesList.filter(Boolean).length,
        totalCalculations,
        totalPledges,
        pendingLocations,
        verifiedLocations,
        totalDrives,
        activeChallenges,
        openReports,
        newMessages
      }
    });
  } catch (err) {
    next(err);
  }
}

export async function listAllUsersAdmin(req, res, next) {
  try {
    const users = await User.find()
      .select('fullName email role isActive country city greenScore createdAt')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    res.json({ users });
  } catch (err) {
    next(err);
  }
}

export async function updateUserAdmin(req, res, next) {
  try {
    const { role, isActive } = req.body;
    const updates = {};
    if (['user', 'admin'].includes(role)) updates.role = role;
    if (typeof isActive === 'boolean') updates.isActive = isActive;

    if (req.params.id === req.user._id.toString() && updates.isActive === false) {
      return res.status(400).json({ error: 'Cannot deactivate your own active admin session' });
    }

    const updated = await User.findByIdAndUpdate(req.params.id, { $set: updates }, { new: true }).select(
      'fullName email role isActive country city greenScore'
    );
    if (!updated) return res.status(404).json({ error: 'User not found' });
    res.json({ user: updated });
  } catch (err) {
    next(err);
  }
}

export async function listLocationsForAdmin(req, res, next) {
  try {
    const locations = await GreenLocation.find()
      .populate('submittedBy', 'fullName email')
      .sort({ verificationStatus: 1, createdAt: -1 })
      .limit(150)
      .lean();
    res.json({
      locations: locations.map((l) => ({
        ...l,
        coordinates: { lat: l.location.coordinates[1], lng: l.location.coordinates[0] }
      }))
    });
  } catch (err) {
    next(err);
  }
}

export async function verifyOrRejectLocation(req, res, next) {
  try {
    const { verificationStatus, sourceAttribution } = req.body;
    if (!['verified', 'rejected', 'community_pending'].includes(verificationStatus)) {
      return res.status(400).json({ error: 'Invalid verificationStatus' });
    }

    const location = await GreenLocation.findById(req.params.id);
    if (!location) return res.status(404).json({ error: 'Location not found' });

    const previousStatus = location.verificationStatus;
    location.verificationStatus = verificationStatus;
    if (sourceAttribution) {
      location.sourceAttribution = sourceAttribution;
    } else if (verificationStatus === 'verified') {
      location.sourceAttribution = 'Verified by GreenCity Global Moderators';
    }

    if (verificationStatus === 'verified') {
      location.verifiedBy = req.user._id;
      location.verifiedAt = new Date();
    }

    await location.save();

    if (verificationStatus === 'verified' && previousStatus !== 'verified' && location.submittedBy) {
      await awardGreenPoints({
        userId: location.submittedBy,
        actionType: 'location_verified',
        referenceId: location._id.toString(),
        points: POINTS_TABLE.location_verified,
        country: location.country,
        description: `Verified green location: ${location.name}`
      });
    }

    res.json({ location });
  } catch (err) {
    next(err);
  }
}

export async function createLocationAdmin(req, res, next) {
  try {
    const { name, category, description, country, countryCode = '', stateProvince = '', city = '', address = '', lat, lng, sourceAttribution } = req.body;
    const location = await GreenLocation.create({
      name,
      category,
      description,
      country,
      countryCode: countryCode.toUpperCase(),
      stateProvince,
      city,
      address,
      location: { type: 'Point', coordinates: [Number(lng), Number(lat)] },
      verificationStatus: 'verified',
      sourceAttribution: sourceAttribution || 'Verified by GreenCity Admin',
      submittedBy: req.user._id,
      verifiedBy: req.user._id,
      verifiedAt: new Date()
    });
    res.status(201).json({ location });
  } catch (err) {
    next(err);
  }
}

export async function deleteLocationAdmin(req, res, next) {
  try {
    const deleted = await GreenLocation.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Location not found' });
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
}

export async function createPlantationDriveAdmin(req, res, next) {
  try {
    const { title, description, organizer, country, countryCode = '', stateProvince = '', city, lat, lng, eventDate, targetTrees } = req.body;
    const drive = await PlantationDrive.create({
      title,
      description,
      organizer,
      country,
      countryCode: countryCode.toUpperCase(),
      stateProvince,
      city,
      coordinates: { lat: Number(lat), lng: Number(lng) },
      eventDate: new Date(eventDate),
      targetTrees: Number(targetTrees) || 100,
      createdBy: req.user._id
    });
    res.status(201).json({ drive });
  } catch (err) {
    next(err);
  }
}

export async function createWeeklyChallengeAdmin(req, res, next) {
  try {
    const { title, description, category, pointsReward, startDate, endDate } = req.body;
    const challenge = await WeeklyChallenge.create({
      title,
      description,
      category,
      pointsReward: Number(pointsReward) || 40,
      startDate: startDate ? new Date(startDate) : new Date(),
      endDate: endDate ? new Date(endDate) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      isActive: true,
      createdBy: req.user._id
    });
    res.status(201).json({ challenge });
  } catch (err) {
    next(err);
  }
}

export async function listReportsAdmin(req, res, next) {
  try {
    const reports = await ContentReport.find().sort({ status: 1, createdAt: -1 }).limit(100).lean();
    res.json({ reports });
  } catch (err) {
    next(err);
  }
}

export async function resolveReportAdmin(req, res, next) {
  try {
    const { status, moderatorNote, hideTarget } = req.body;
    const report = await ContentReport.findById(req.params.id);
    if (!report) return res.status(404).json({ error: 'Report not found' });

    if (['open', 'resolved', 'dismissed'].includes(status)) report.status = status;
    if (moderatorNote !== undefined) report.moderatorNote = moderatorNote;
    await report.save();

    if (hideTarget) {
      if (report.targetType === 'pledge') {
        await Pledge.findByIdAndUpdate(report.targetId, { status: 'hidden' });
      } else if (report.targetType === 'green_location') {
        await GreenLocation.findByIdAndUpdate(report.targetId, { verificationStatus: 'rejected' });
      }
    }

    res.json({ report });
  } catch (err) {
    next(err);
  }
}

export async function listContactMessagesAdmin(req, res, next) {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 }).limit(100).lean();
    res.json({ messages });
  } catch (err) {
    next(err);
  }
}

export async function updateContactMessageStatusAdmin(req, res, next) {
  try {
    const { status, adminNote } = req.body;
    const updated = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { $set: { ...(status ? { status } : {}), ...(adminNote !== undefined ? { adminNote } : {}) } },
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: 'Message not found' });
    res.json({ message: updated });
  } catch (err) {
    next(err);
  }
}

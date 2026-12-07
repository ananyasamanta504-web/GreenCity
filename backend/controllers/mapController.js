import { GreenLocation } from '../models/GreenLocation.js';
import { PlantationDrive } from '../models/PlantationDrive.js';
import { fetchVerifiedOsmFeatures } from '../services/osmMapService.js';

export async function listMapLocations(req, res, next) {
  try {
    const { country, city, category, status, lat, lng, includeOsm = 'true', radius = 5000 } = req.query;

    const filter = { verificationStatus: { $ne: 'rejected' } };
    if (status && ['verified', 'community_pending'].includes(status)) {
      filter.verificationStatus = status;
    }
    if (country) {
      filter.country = new RegExp(`^${country.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
    }
    if (city) {
      filter.city = new RegExp(city.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    }
    if (category && category !== 'all') {
      filter.category = category;
    }

    const dbLocations = await GreenLocation.find(filter)
      .sort({ verificationStatus: 1, createdAt: -1 })
      .limit(200)
      .lean();

    const normalizedDb = dbLocations.map((loc) => ({
      _id: loc._id,
      name: loc.name,
      category: loc.category,
      description: loc.description,
      country: loc.country,
      countryCode: loc.countryCode,
      stateProvince: loc.stateProvince,
      city: loc.city,
      address: loc.address,
      coordinates: {
        lat: loc.location.coordinates[1],
        lng: loc.location.coordinates[0]
      },
      verificationStatus: loc.verificationStatus,
      sourceAttribution: loc.sourceAttribution,
      isDemo: Boolean(loc.isDemo),
      isExternalOsm: false,
      createdAt: loc.createdAt
    }));

    let osmResult = { available: false, features: [], source: 'OpenStreetMap (Overpass API)' };
    if (includeOsm === 'true' && lat && lng) {
      osmResult = await fetchVerifiedOsmFeatures({ lat, lng, radiusMeters: radius });
      if (category && category !== 'all') {
        osmResult.features = osmResult.features.filter((f) => f.category === category);
      }
    }

    // Also include active/upcoming plantation drives as map items
    const driveFilter = { status: { $in: ['upcoming', 'ongoing'] } };
    if (country) {
      driveFilter.country = filter.country;
    }
    const drives = await PlantationDrive.find(driveFilter).sort({ eventDate: 1 }).limit(50).lean();

    res.json({
      locations: [...normalizedDb, ...osmResult.features],
      drives,
      osmMeta: {
        available: osmResult.available,
        source: osmResult.source,
        count: osmResult.features.length,
        reason: osmResult.reason || null
      }
    });
  } catch (err) {
    next(err);
  }
}

export async function suggestGreenLocation(req, res, next) {
  try {
    const {
      name,
      category,
      description,
      country,
      countryCode = '',
      stateProvince = '',
      city = '',
      address = '',
      lat,
      lng
    } = req.body;

    const location = await GreenLocation.create({
      name,
      category,
      description,
      country,
      countryCode: countryCode.toUpperCase(),
      stateProvince,
      city,
      address,
      location: {
        type: 'Point',
        coordinates: [Number(lng), Number(lat)]
      },
      verificationStatus: 'community_pending',
      sourceAttribution: 'Community Submitted – Pending Verification',
      submittedBy: req.user._id
    });

    res.status(201).json({
      location: {
        ...location.toObject(),
        coordinates: { lat: Number(lat), lng: Number(lng) }
      },
      notice: 'Location submitted for community review. It is marked unverified until reviewed by an administrator.'
    });
  } catch (err) {
    next(err);
  }
}

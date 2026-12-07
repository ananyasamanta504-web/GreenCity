import { User } from '../models/User.js';
import { signAuthToken } from '../middleware/auth.js';

function sanitizeUser(user) {
  return {
    id: user._id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    country: user.country,
    countryCode: user.countryCode,
    stateProvince: user.stateProvince,
    city: user.city,
    coordinates: user.coordinates,
    preferences: user.preferences,
    greenScore: user.greenScore,
    unlockedAchievements: user.unlockedAchievements,
    createdAt: user.createdAt
  };
}

export async function registerUser(req, res, next) {
  try {
    const {
      fullName,
      email,
      password,
      country,
      countryCode = '',
      stateProvince = '',
      city,
      language = 'en',
      unitSystem = 'metric',
      timezone = 'UTC'
    } = req.body;

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const passwordHash = await User.hashPassword(password);
    const user = await User.create({
      fullName,
      email: email.toLowerCase(),
      passwordHash,
      role: 'user',
      country,
      countryCode: countryCode.toUpperCase(),
      stateProvince,
      city,
      preferences: {
        language: ['en', 'bn', 'hi'].includes(language) ? language : 'en',
        unitSystem: unitSystem === 'imperial' ? 'imperial' : 'metric',
        timezone
      }
    });

    const token = signAuthToken(user);
    res.status(201).json({
      token,
      user: sanitizeUser(user)
    });
  } catch (err) {
    next(err);
  }
}

export async function loginUser(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    if (!user.isActive) {
      return res.status(403).json({ error: 'This account has been deactivated by an administrator' });
    }

    const valid = await user.comparePassword(password);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = signAuthToken(user);
    res.json({
      token,
      user: sanitizeUser(user)
    });
  } catch (err) {
    next(err);
  }
}

export async function getCurrentUser(req, res) {
  res.json({ user: sanitizeUser(req.user) });
}

export async function updateProfilePreferences(req, res, next) {
  try {
    const updates = {};
    const { fullName, country, countryCode, stateProvince, city, coordinates, preferences } = req.body;

    if (fullName) updates.fullName = fullName;
    if (country) updates.country = country;
    if (countryCode !== undefined) updates.countryCode = String(countryCode).toUpperCase();
    if (stateProvince !== undefined) updates.stateProvince = stateProvince;
    if (city) updates.city = city;
    if (coordinates && typeof coordinates.lat === 'number' && typeof coordinates.lng === 'number') {
      updates.coordinates = { lat: coordinates.lat, lng: coordinates.lng };
    }
    if (preferences) {
      if (['en', 'bn', 'hi'].includes(preferences.language)) {
        updates['preferences.language'] = preferences.language;
      }
      if (['metric', 'imperial'].includes(preferences.unitSystem)) {
        updates['preferences.unitSystem'] = preferences.unitSystem;
      }
      if (preferences.timezone) {
        updates['preferences.timezone'] = preferences.timezone;
      }
    }

    const updated = await User.findByIdAndUpdate(req.user._id, { $set: updates }, { new: true, runValidators: true });
    res.json({ user: sanitizeUser(updated) });
  } catch (err) {
    next(err);
  }
}

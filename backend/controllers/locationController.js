import {
  COUNTRIES_CATALOG,
  reverseGeocodeCoordinates,
  searchWorldwideLocations
} from '../services/locationService.js';

export function listCountries(req, res) {
  res.json({
    count: COUNTRIES_CATALOG.length,
    countries: COUNTRIES_CATALOG
  });
}

export async function searchLocations(req, res, next) {
  try {
    const q = (req.query.q || '').trim();
    const countryCode = (req.query.countryCode || '').trim();
    if (q.length < 2) {
      return res.json({ results: [] });
    }
    const results = await searchWorldwideLocations(q, countryCode);
    res.json({ results });
  } catch (err) {
    next(err);
  }
}

export async function reverseGeocode(req, res, next) {
  try {
    const { lat, lng } = req.query;
    if (!lat || !lng) {
      return res.status(400).json({ error: 'lat and lng query parameters are required' });
    }
    const resolved = await reverseGeocodeCoordinates(lat, lng);
    res.json({ location: resolved });
  } catch (err) {
    next(err);
  }
}

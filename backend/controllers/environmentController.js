import {
  getLocationEnvironmentOverview,
  getNasaGlobalEvents,
  getWorldBankCountryClimateData
} from '../services/environmentService.js';

export async function getEnvironmentOverview(req, res, next) {
  try {
    const { lat, lng, city = '', country = '', countryCode = '' } = req.query;
    const overview = await getLocationEnvironmentOverview({
      lat,
      lng,
      city,
      country,
      countryCode
    });
    res.json(overview);
  } catch (err) {
    next(err);
  }
}

export async function getGlobalClimateAlerts(req, res, next) {
  try {
    const limit = Math.min(Math.max(Number(req.query.limit) || 15, 1), 30);
    const data = await getNasaGlobalEvents(limit);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function getCountryClimateIndicators(req, res, next) {
  try {
    const { countryCode } = req.params;
    const data = await getWorldBankCountryClimateData(countryCode);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

import { CarbonCalculation } from '../models/CarbonCalculation.js';
import {
  ASSUMPTIONS_VERSION,
  CONSUMPTION_ANNUAL_KG_CO2E,
  COUNTRY_GRID_FACTORS_KG_PER_KWH,
  DIET_ANNUAL_KG_CO2E,
  TRANSPORT_FACTORS_KG_PER_KM,
  WASTE_FACTORS_KG_CO2E_PER_KG_WASTE,
  calculateCarbonFootprint
} from '../utils/carbonFactors.js';

export function getCarbonFactorsCatalog(req, res) {
  res.json({
    version: ASSUMPTIONS_VERSION,
    transportFactorsKgPerKm: TRANSPORT_FACTORS_KG_PER_KM,
    countryGridFactorsKgPerKwh: COUNTRY_GRID_FACTORS_KG_PER_KWH,
    dietAnnualKgCo2e: DIET_ANNUAL_KG_CO2E,
    consumptionAnnualKgCo2e: CONSUMPTION_ANNUAL_KG_CO2E,
    wasteFactorsKgCo2ePerKg: WASTE_FACTORS_KG_CO2E_PER_KG_WASTE
  });
}

export async function computeCarbonFootprint(req, res, next) {
  try {
    const calculation = calculateCarbonFootprint(req.body);
    const shouldSave = Boolean(req.body.saveToHistory && req.user);

    let savedRecord = null;
    if (shouldSave) {
      savedRecord = await CarbonCalculation.create({
        userId: req.user._id,
        location: {
          country: req.body.location?.country || req.user.country || 'Global',
          countryCode: (req.body.location?.countryCode || req.user.countryCode || '').toUpperCase(),
          city: req.body.location?.city || req.user.city || ''
        },
        unitSystem: req.body.unitSystem === 'imperial' ? 'imperial' : 'metric',
        inputs: calculation.normalizedInputs,
        results: calculation.results,
        assumptionsVersion: ASSUMPTIONS_VERSION
      });
    }

    res.status(shouldSave ? 201 : 200).json({
      ...calculation,
      savedId: savedRecord?._id || null,
      savedAt: savedRecord?.createdAt || null
    });
  } catch (err) {
    next(err);
  }
}

export async function getCarbonHistory(req, res, next) {
  try {
    const history = await CarbonCalculation.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();
    res.json({ history });
  } catch (err) {
    next(err);
  }
}

export async function deleteCarbonEntry(req, res, next) {
  try {
    const deleted = await CarbonCalculation.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });
    if (!deleted) {
      return res.status(404).json({ error: 'Calculation record not found' });
    }
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
}

/**
 * Configurable, documented emission factors for global carbon footprint estimation.
 * Factors are expressed in kg CO2e per unit (km, kWh, kg, or annual baseline).
 * Sources:
 * - Transport & Waste: UK DESNZ / DEFRA GHG Conversion Factors & IPCC AR6 reference ranges
 * - Country Electricity Grid Intensity: Ember / IEA / Our World in Data published national grid averages (gCO2e/kWh -> kgCO2e/kWh)
 * - Diet baselines: Poore & Nemecek (Science, 2018) / FAO global dietary footprint averages
 */

export const ASSUMPTIONS_VERSION = '2025.1';

export const TRANSPORT_FACTORS_KG_PER_KM = {
  car: {
    petrol: 0.171,
    diesel: 0.168,
    hybrid: 0.115,
    electric: 0.047 // Lifecycle grid-charged average reference
  },
  motorcycle: 0.113,
  bus: 0.089,
  train: 0.035,
  metro: 0.028,
  airTravel: 0.185, // Blended short/long haul with radiative forcing uplift
  walking: 0,
  cycling: 0
};

// Representative national grid carbon intensity (kg CO2e per kWh)
// Users can also inspect or override this factor in the UI.
export const COUNTRY_GRID_FACTORS_KG_PER_KWH = {
  GLOBAL: { factor: 0.475, country: 'Global Average', source: 'Ember / IEA Global Electricity Average Reference' },
  IS: { factor: 0.015, country: 'Iceland', source: 'Geothermal & Hydro National Grid Reference' },
  NO: { factor: 0.024, country: 'Norway', source: 'Hydro-dominant National Grid Reference' },
  SE: { factor: 0.041, country: 'Sweden', source: 'Nuclear & Hydro National Grid Reference' },
  FR: { factor: 0.056, country: 'France', source: 'Low-carbon Nuclear & Renewables Grid Reference' },
  CH: { factor: 0.038, country: 'Switzerland', source: 'Hydro & Nuclear Grid Reference' },
  BR: { factor: 0.098, country: 'Brazil', source: 'Hydro & Renewables Grid Reference' },
  NZ: { factor: 0.115, country: 'New Zealand', source: 'Geothermal & Hydro Grid Reference' },
  CA: { factor: 0.125, country: 'Canada', source: 'National Blended Grid Reference' },
  AT: { factor: 0.135, country: 'Austria', source: 'National Grid Reference' },
  FI: { factor: 0.085, country: 'Finland', source: 'National Grid Reference' },
  ES: { factor: 0.175, country: 'Spain', source: 'National Grid Reference' },
  UK: { factor: 0.207, country: 'United Kingdom', source: 'DESNZ Grid Factor Reference' },
  GB: { factor: 0.207, country: 'United Kingdom', source: 'DESNZ Grid Factor Reference' },
  KE: { factor: 0.155, country: 'Kenya', source: 'Geothermal & Hydro Grid Reference' },
  IT: { factor: 0.315, country: 'Italy', source: 'National Grid Reference' },
  DE: { factor: 0.355, country: 'Germany', source: 'Umweltbundesamt Grid Reference' },
  US: { factor: 0.369, country: 'United States', source: 'US EPA eGRID National Average Reference' },
  NL: { factor: 0.325, country: 'Netherlands', source: 'National Grid Reference' },
  JP: { factor: 0.435, country: 'Japan', source: 'National Grid Reference' },
  KR: { factor: 0.415, country: 'South Korea', source: 'National Grid Reference' },
  MX: { factor: 0.425, country: 'Mexico', source: 'National Grid Reference' },
  TR: { factor: 0.430, country: 'Turkey', source: 'National Grid Reference' },
  AE: { factor: 0.440, country: 'United Arab Emirates', source: 'National Grid Reference' },
  SG: { factor: 0.408, country: 'Singapore', source: 'EMA Grid Emission Factor Reference' },
  TH: { factor: 0.460, country: 'Thailand', source: 'National Grid Reference' },
  AU: { factor: 0.520, country: 'Australia', source: 'National Greenhouse Accounts Reference' },
  CN: { factor: 0.545, country: 'China', source: 'National Grid Reference' },
  BD: { factor: 0.575, country: 'Bangladesh', source: 'National Grid Reference' },
  VN: { factor: 0.495, country: 'Vietnam', source: 'National Grid Reference' },
  PL: { factor: 0.635, country: 'Poland', source: 'National Grid Reference' },
  ID: { factor: 0.655, country: 'Indonesia', source: 'National Grid Reference' },
  IN: { factor: 0.708, country: 'India', source: 'CEA CO2 Baseline Database Reference' },
  ZA: { factor: 0.785, country: 'South Africa', source: 'National Grid Reference' },
  NG: { factor: 0.430, country: 'Nigeria', source: 'National Grid Reference' },
  EG: { factor: 0.455, country: 'Egypt', source: 'National Grid Reference' },
  AR: { factor: 0.310, country: 'Argentina', source: 'National Grid Reference' },
  CL: { factor: 0.295, country: 'Chile', source: 'National Grid Reference' },
  CO: { factor: 0.165, country: 'Colombia', source: 'Hydro-dominant Grid Reference' },
  PK: { factor: 0.390, country: 'Pakistan', source: 'National Grid Reference' },
  PH: { factor: 0.560, country: 'Philippines', source: 'National Grid Reference' },
  MY: { factor: 0.550, country: 'Malaysia', source: 'National Grid Reference' }
};

export const DIET_ANNUAL_KG_CO2E = {
  vegan: 1050,
  vegetarian: 1390,
  pescatarian: 1580,
  moderate_meat: 2050,
  high_meat: 2790
};

export const CONSUMPTION_ANNUAL_KG_CO2E = {
  minimalist: 480,
  average: 1120,
  frequent: 2150
};

export const WASTE_FACTORS_KG_CO2E_PER_KG_WASTE = {
  landfill: 0.58,
  mixed_recycling: 0.29,
  compost_and_recycle: 0.14,
  zero_waste: 0.06
};

const MILES_TO_KM = 1.60934;
const LBS_TO_KG = 0.453592;

export function getGridFactorForCountry(countryCode) {
  const code = (countryCode || '').trim().toUpperCase();
  return COUNTRY_GRID_FACTORS_KG_PER_KWH[code] || COUNTRY_GRID_FACTORS_KG_PER_KWH.GLOBAL;
}

export function calculateCarbonFootprint(payload) {
  const unitSystem = payload.unitSystem === 'imperial' ? 'imperial' : 'metric';
  const distMultiplier = unitSystem === 'imperial' ? MILES_TO_KM : 1;
  const massMultiplier = unitSystem === 'imperial' ? LBS_TO_KG : 1;

  const t = payload.transport || {};
  const carKmWeek = Math.max(0, Number(t.carDistancePerWeek || 0)) * distMultiplier;
  const carFuelType = TRANSPORT_FACTORS_KG_PER_KM.car[t.carFuelType] ? t.carFuelType : 'petrol';
  const motorcycleKmWeek = Math.max(0, Number(t.motorcycleDistancePerWeek || 0)) * distMultiplier;
  const busKmWeek = Math.max(0, Number(t.busDistancePerWeek || 0)) * distMultiplier;
  const trainKmWeek = Math.max(0, Number(t.trainDistancePerWeek || 0)) * distMultiplier;
  const metroKmWeek = Math.max(0, Number(t.metroDistancePerWeek || 0)) * distMultiplier;
  const airTravelKmYear = Math.max(0, Number(t.airTravelDistancePerYear || 0)) * distMultiplier;
  const walkingKmWeek = Math.max(0, Number(t.walkingDistancePerWeek || 0)) * distMultiplier;
  const cyclingKmWeek = Math.max(0, Number(t.cyclingDistancePerWeek || 0)) * distMultiplier;

  const weeksPerYear = 52.1429;
  const carAnnual = carKmWeek * weeksPerYear * TRANSPORT_FACTORS_KG_PER_KM.car[carFuelType];
  const motoAnnual = motorcycleKmWeek * weeksPerYear * TRANSPORT_FACTORS_KG_PER_KM.motorcycle;
  const busAnnual = busKmWeek * weeksPerYear * TRANSPORT_FACTORS_KG_PER_KM.bus;
  const trainAnnual = trainKmWeek * weeksPerYear * TRANSPORT_FACTORS_KG_PER_KM.train;
  const metroAnnual = metroKmWeek * weeksPerYear * TRANSPORT_FACTORS_KG_PER_KM.metro;
  const airAnnual = airTravelKmYear * TRANSPORT_FACTORS_KG_PER_KM.airTravel;

  const transportAnnual = Number((carAnnual + motoAnnual + busAnnual + trainAnnual + metroAnnual + airAnnual).toFixed(2));

  // Electricity
  const elec = payload.electricity || {};
  const monthlyKwh = Math.max(0, Number(elec.monthlyKwh || 0));
  const countryLookup = getGridFactorForCountry(payload.location?.countryCode);
  const customFactor = elec.customGridFactor !== undefined && elec.customGridFactor !== null && elec.customGridFactor !== ''
    ? Math.max(0, Number(elec.customGridFactor))
    : null;
  const gridFactor = customFactor !== null && !Number.isNaN(customFactor) ? customFactor : countryLookup.factor;
  const gridFactorSource = customFactor !== null ? 'User-specified regional grid factor' : countryLookup.source;
  const electricityAnnual = Number((monthlyKwh * 12 * gridFactor).toFixed(2));

  // Lifestyle
  const life = payload.lifestyle || {};
  const dietKey = DIET_ANNUAL_KG_CO2E[life.diet] ? life.diet : 'moderate_meat';
  const habitKey = CONSUMPTION_ANNUAL_KG_CO2E[life.consumptionHabit] ? life.consumptionHabit : 'average';
  const lifestyleAnnual = Number((DIET_ANNUAL_KG_CO2E[dietKey] + CONSUMPTION_ANNUAL_KG_CO2E[habitKey]).toFixed(2));

  // Waste
  const waste = payload.waste || {};
  const weeklyWasteKg = Math.max(0, Number(waste.weeklyWaste || 0)) * massMultiplier;
  const wasteMethod = WASTE_FACTORS_KG_CO2E_PER_KG_WASTE[waste.managementMethod]
    ? waste.managementMethod
    : 'mixed_recycling';
  const wasteAnnual = Number((weeklyWasteKg * weeksPerYear * WASTE_FACTORS_KG_CO2E_PER_KG_WASTE[wasteMethod]).toFixed(2));

  const annualKgCo2e = Number((transportAnnual + electricityAnnual + lifestyleAnnual + wasteAnnual).toFixed(2));
  const monthlyKgCo2e = Number((annualKgCo2e / 12).toFixed(2));
  const dailyKgCo2e = Number((annualKgCo2e / 365).toFixed(2));

  // Personalized recommendations
  const recommendations = [];
  if (carAnnual > 1000 && carFuelType !== 'electric') {
    recommendations.push({
      category: 'transportation',
      priority: 'high',
      title: 'Shift short car trips to public transit, cycling, or walking',
      detail: `Personal car travel accounts for ${Math.round(carAnnual)} kg CO2e/year. Shifting 30% of weekly car distance to metro/bus or cycling could save roughly ${Math.round(carAnnual * 0.25)} kg CO2e/year.`
    });
  }
  if (airAnnual > 900) {
    recommendations.push({
      category: 'transportation',
      priority: 'medium',
      title: 'Consolidate flights or choose rail for regional trips',
      detail: `Air travel adds ${Math.round(airAnnual)} kg CO2e/year. Choosing high-speed or regional rail where available cuts per-km emissions by up to 80%.`
    });
  }
  if (electricityAnnual > 1500) {
    recommendations.push({
      category: 'electricity',
      priority: 'high',
      title: 'Reduce peak electricity demand and explore clean energy tariffs',
      detail: `With a grid factor of ${gridFactor} kg CO2e/kWh, reducing monthly consumption by 15% saves about ${Math.round(electricityAnnual * 0.15)} kg CO2e/year.`
    });
  }
  if (dietKey === 'high_meat' || dietKey === 'moderate_meat') {
    recommendations.push({
      category: 'lifestyle',
      priority: 'medium',
      title: 'Introduce plant-forward meals several days per week',
      detail: 'Shifting from high or moderate meat intake toward plant-rich meals can reduce dietary emissions by 300–1,000 kg CO2e/year.'
    });
  }
  if (wasteMethod === 'landfill' || weeklyWasteKg > 12) {
    recommendations.push({
      category: 'waste',
      priority: 'medium',
      title: 'Compost organics and sort recyclables',
      detail: 'Diverting organic waste from landfill avoids methane generation and cuts household waste emissions by over 50%.'
    });
  }
  if (recommendations.length === 0) {
    recommendations.push({
      category: 'community',
      priority: 'low',
      title: 'Share your sustainable habits in the GreenCity Community',
      detail: 'Your estimated footprint is well below the ~4.7 tonnes global per-capita benchmark. Inspire others by sharing a pledge or mentoring a local drive.'
    });
  }

  return {
    normalizedInputs: {
      transport: {
        carKmPerWeek: Number(carKmWeek.toFixed(2)),
        carFuelType,
        motorcycleKmPerWeek: Number(motorcycleKmWeek.toFixed(2)),
        busKmPerWeek: Number(busKmWeek.toFixed(2)),
        trainKmPerWeek: Number(trainKmWeek.toFixed(2)),
        metroKmPerWeek: Number(metroKmWeek.toFixed(2)),
        airTravelKmPerYear: Number(airTravelKmYear.toFixed(2)),
        walkingKmPerWeek: Number(walkingKmWeek.toFixed(2)),
        cyclingKmPerWeek: Number(cyclingKmWeek.toFixed(2))
      },
      electricity: {
        monthlyKwh,
        gridFactorKgPerKwh: gridFactor,
        gridFactorSource
      },
      lifestyle: {
        diet: dietKey,
        consumptionHabit: habitKey
      },
      waste: {
        weeklyWasteKg: Number(weeklyWasteKg.toFixed(2)),
        managementMethod: wasteMethod
      }
    },
    results: {
      dailyKgCo2e,
      monthlyKgCo2e,
      annualKgCo2e,
      breakdownAnnualKg: {
        transportation: transportAnnual,
        electricity: electricityAnnual,
        lifestyle: lifestyleAnnual,
        waste: wasteAnnual
      }
    },
    assumptions: {
      version: ASSUMPTIONS_VERSION,
      gridFactorUsed: gridFactor,
      gridFactorSource,
      globalPerCapitaBenchmarkKg: 4700,
      methodologyNotes: [
        'Transportation emissions use per-passenger-km distance factors derived from DESNZ/DEFRA & IPCC reference ranges.',
        'Electricity emissions multiply monthly kWh by 12 and the selected country or global grid carbon intensity factor.',
        'Dietary and goods consumption baselines represent peer-reviewed global lifecycle averages (Poore & Nemecek / FAO).',
        'These figures are educational estimates for personal planning, not audited carbon accounting.'
      ]
    },
    recommendations
  };
}

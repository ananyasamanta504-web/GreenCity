import { env } from '../config/env.js';
import { EnvironmentalData } from '../models/EnvironmentalData.js';
import { appCache, fetchJsonWithTimeout } from './cache.js';

const WMO_WEATHER_CODES = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Depositing rime fog',
  51: 'Light drizzle',
  53: 'Moderate drizzle',
  55: 'Dense drizzle',
  61: 'Slight rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  71: 'Slight snow fall',
  73: 'Moderate snow fall',
  75: 'Heavy snow fall',
  80: 'Slight rain showers',
  81: 'Moderate rain showers',
  82: 'Violent rain showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with slight hail',
  99: 'Thunderstorm with heavy hail'
};

function classifyUsAqi(aqi) {
  if (aqi === null || aqi === undefined) return { label: 'Unavailable', level: 'unknown' };
  if (aqi <= 50) return { label: 'Good', level: 'good' };
  if (aqi <= 100) return { label: 'Moderate', level: 'moderate' };
  if (aqi <= 150) return { label: 'Unhealthy for Sensitive Groups', level: 'sensitive' };
  if (aqi <= 200) return { label: 'Unhealthy', level: 'unhealthy' };
  if (aqi <= 300) return { label: 'Very Unhealthy', level: 'very_unhealthy' };
  return { label: 'Hazardous', level: 'hazardous' };
}

async function fetchOpenMeteoWeather(lat, lng) {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m` +
    `&daily=temperature_2m_max,temperature_2m_min,precipitation_sum` +
    `&timezone=auto&forecast_days=7`;
  const data = await fetchJsonWithTimeout(url);
  const current = data.current || {};
  const daily = data.daily || {};

  const forecast7Day = Array.isArray(daily.time)
    ? daily.time.map((date, idx) => ({
        date,
        maxTempC: daily.temperature_2m_max?.[idx] ?? null,
        minTempC: daily.temperature_2m_min?.[idx] ?? null,
        precipitationMm: daily.precipitation_sum?.[idx] ?? null
      }))
    : [];

  return {
    available: current.temperature_2m !== undefined,
    source: 'Open-Meteo Weather Forecast API',
    dataType: 'live',
    coverage: 'city_grid',
    timestamp: current.time || new Date().toISOString(),
    timezone: data.timezone || 'UTC',
    current: {
      temperatureC: current.temperature_2m ?? null,
      apparentTemperatureC: current.apparent_temperature ?? null,
      humidityPercent: current.relative_humidity_2m ?? null,
      windSpeedKmh: current.wind_speed_10m ?? null,
      weatherCode: current.weather_code ?? null,
      weatherDescription: WMO_WEATHER_CODES[current.weather_code] || 'Observed weather'
    },
    forecast7Day
  };
}

async function fetchOpenMeteoAirQuality(lat, lng) {
  const url =
    `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lng}` +
    `&current=us_aqi,european_aqi,pm10,pm2_5,nitrogen_dioxide,ozone,dust` +
    `&hourly=us_aqi,pm2_5,pm10&timezone=auto&forecast_days=2`;
  const data = await fetchJsonWithTimeout(url);
  const current = data.current || {};
  const hourly = data.hourly || {};

  const hourlyTrend = Array.isArray(hourly.time)
    ? hourly.time.slice(0, 24).map((time, idx) => ({
        time,
        label: time.slice(11, 16),
        usAqi: hourly.us_aqi?.[idx] ?? null,
        pm25: hourly.pm2_5?.[idx] ?? null,
        pm10: hourly.pm10?.[idx] ?? null
      }))
    : [];

  const usAqi = current.us_aqi ?? null;

  return {
    available: usAqi !== null || current.pm2_5 !== null || current.pm10 !== null,
    source: 'Open-Meteo Air Quality API (CAMS / Copernicus Global Model)',
    dataType: 'live',
    coverage: 'city_grid',
    timestamp: current.time || new Date().toISOString(),
    current: {
      usAqi,
      europeanAqi: current.european_aqi ?? null,
      aqiCategory: classifyUsAqi(usAqi),
      pm25: current.pm2_5 ?? null,
      pm10: current.pm10 ?? null,
      no2: current.nitrogen_dioxide ?? null,
      ozone: current.ozone ?? null,
      dust: current.dust ?? null
    },
    hourlyTrend
  };
}

async function fetchWaqiStation(lat, lng) {
  if (!env.waqiToken) {
    return {
      available: false,
      configured: false,
      source: 'World Air Quality Index (WAQI)',
      reason: 'WAQI_API_TOKEN not configured on server'
    };
  }
  const url = `https://api.waqi.info/feed/geo:${lat};${lng}/?token=${encodeURIComponent(env.waqiToken)}`;
  const data = await fetchJsonWithTimeout(url);
  if (data.status !== 'ok' || !data.data) {
    return {
      available: false,
      configured: true,
      source: 'World Air Quality Index (WAQI)',
      reason: 'No nearby monitoring station returned by WAQI'
    };
  }

  const d = data.data;
  return {
    available: true,
    configured: true,
    source: 'World Air Quality Index (WAQI)',
    dataType: 'live',
    coverage: 'station',
    stationName: d.city?.name || 'Ground Monitoring Station',
    timestamp: d.time?.iso || new Date().toISOString(),
    aqi: typeof d.aqi === 'number' ? d.aqi : null,
    pm25: d.iaqi?.pm25?.v ?? null,
    pm10: d.iaqi?.pm10?.v ?? null,
    attribution: d.attributions || []
  };
}

async function fetchOpenAqStations(lat, lng) {
  if (!env.openAqKey) {
    return {
      available: false,
      configured: false,
      source: 'OpenAQ v3',
      reason: 'OPENAQ_API_KEY not configured on server'
    };
  }
  const url = `https://api.openaq.org/v3/locations?coordinates=${lat},${lng}&radius=25000&limit=3`;
  const data = await fetchJsonWithTimeout(url, {
    headers: { 'X-API-Key': env.openAqKey }
  });
  const results = Array.isArray(data.results) ? data.results : [];
  if (results.length === 0) {
    return {
      available: false,
      configured: true,
      source: 'OpenAQ v3',
      reason: 'No OpenAQ sensors found within 25 km'
    };
  }
  return {
    available: true,
    configured: true,
    source: 'OpenAQ v3',
    dataType: 'live',
    coverage: 'station',
    stations: results.map((s) => ({
      id: s.id,
      name: s.name,
      country: s.country?.name || '',
      lastUpdated: s.datetimeLast?.utc || null
    }))
  };
}

async function fetchWorldBankIndicator(countryCode, indicatorCode) {
  const code = (countryCode || '').trim().toUpperCase();
  if (!code || code.length !== 2) return null;

  const url = `https://api.worldbank.org/v2/country/${code}/indicator/${indicatorCode}?format=json&per_page=15`;
  const json = await fetchJsonWithTimeout(url);
  if (!Array.isArray(json) || !Array.isArray(json[1])) return null;

  const series = json[1]
    .filter((row) => row.value !== null && row.value !== undefined)
    .map((row) => ({
      year: row.date,
      value: Number(Number(row.value).toFixed(3))
    }))
    .sort((a, b) => Number(a.year) - Number(b.year));

  if (series.length === 0) return null;
  const latest = series[series.length - 1];
  return {
    latestValue: latest.value,
    latestYear: latest.year,
    series,
    countryName: json[1][0]?.country?.value || code
  };
}

export async function getWorldBankCountryClimateData(countryCode) {
  const code = (countryCode || '').trim().toUpperCase();
  if (!code || code.length !== 2) {
    return { available: false, reason: 'Select a specific country for World Bank historical indicators' };
  }

  const cacheKey = `wb_climate:${code}`;
  const cached = appCache.get(cacheKey);
  if (cached) return cached;

  const [co2Res, renewRes, forestRes] = await Promise.allSettled([
    fetchWorldBankIndicator(code, 'EN.GHG.CO2.PC.CE.AR5'),
    fetchWorldBankIndicator(code, 'EG.FEC.RNEW.ZS'),
    fetchWorldBankIndicator(code, 'AG.LND.FRST.ZS')
  ]);

  const co2 = co2Res.status === 'fulfilled' ? co2Res.value : null;
  const renewable = renewRes.status === 'fulfilled' ? renewRes.value : null;
  const forest = forestRes.status === 'fulfilled' ? forestRes.value : null;

  const available = Boolean(co2 || renewable || forest);
  const result = {
    available,
    source: 'World Bank Open Data',
    dataType: 'historical',
    coverage: 'country',
    countryCode: code,
    indicators: {
      co2PerCapitaTonnes: co2,
      renewableEnergyPercent: renewable,
      forestAreaPercent: forest
    }
  };

  appCache.set(cacheKey, result, 6 * 3600);
  return result;
}

export async function getNasaGlobalEvents(limit = 12) {
  const cacheKey = `nasa_eonet:${limit}`;
  const cached = appCache.get(cacheKey);
  if (cached) return cached;

  try {
    const data = await fetchJsonWithTimeout(
      `https://eonet.gsfc.nasa.gov/api/v3/events?limit=${limit}&status=open`,
      {},
      8000
    );
    const events = Array.isArray(data.events)
      ? data.events.map((ev) => {
          const latestGeo = ev.geometry?.[ev.geometry.length - 1] || null;
          const coords = latestGeo?.coordinates;
          return {
            id: ev.id,
            title: ev.title,
            category: ev.categories?.[0]?.title || 'Environmental Event',
            date: latestGeo?.date || null,
            coordinates:
              Array.isArray(coords) && coords.length >= 2 && typeof coords[0] === 'number'
                ? { lng: coords[0], lat: coords[1] }
                : null,
            link: ev.link || null,
            source: 'NASA EONET v3'
          };
        })
      : [];

    const payload = {
      available: events.length > 0,
      source: 'NASA Earth Observatory Natural Event Tracker (EONET)',
      dataType: 'live',
      coverage: 'global',
      fetchedAt: new Date().toISOString(),
      events
    };
    appCache.set(cacheKey, payload, 1800);
    return payload;
  } catch (err) {
    return {
      available: false,
      source: 'NASA EONET v3',
      reason: err.message,
      events: []
    };
  }
}

export async function getLocationEnvironmentOverview({ lat, lng, city = '', country = '', countryCode = '' }) {
  const hasCoords =
    lat !== undefined &&
    lng !== undefined &&
    lat !== null &&
    lng !== null &&
    !Number.isNaN(Number(lat)) &&
    !Number.isNaN(Number(lng));

  const numLat = hasCoords ? Number(lat) : null;
  const numLng = hasCoords ? Number(lng) : null;
  const locationKey = hasCoords ? `${numLat.toFixed(2)},${numLng.toFixed(2)}` : `country:${countryCode || 'GLOBAL'}`;

  const cacheKey = `env_overview:${locationKey}:${countryCode}`;
  const cached = appCache.get(cacheKey);
  if (cached) return cached;

  const [weatherRes, aqRes, waqiRes, openAqRes, wbRes, nasaRes] = await Promise.allSettled([
    hasCoords ? fetchOpenMeteoWeather(numLat, numLng) : Promise.resolve({ available: false, reason: 'Coordinates required' }),
    hasCoords ? fetchOpenMeteoAirQuality(numLat, numLng) : Promise.resolve({ available: false, reason: 'Coordinates required' }),
    hasCoords ? fetchWaqiStation(numLat, numLng) : Promise.resolve({ available: false, configured: Boolean(env.waqiToken) }),
    hasCoords ? fetchOpenAqStations(numLat, numLng) : Promise.resolve({ available: false, configured: Boolean(env.openAqKey) }),
    getWorldBankCountryClimateData(countryCode),
    getNasaGlobalEvents(10)
  ]);

  const weather = weatherRes.status === 'fulfilled' ? weatherRes.value : { available: false, source: 'Open-Meteo Weather', reason: weatherRes.reason?.message };
  const airQuality = aqRes.status === 'fulfilled' ? aqRes.value : { available: false, source: 'Open-Meteo Air Quality', reason: aqRes.reason?.message };
  const waqi = waqiRes.status === 'fulfilled' ? waqiRes.value : { available: false, source: 'WAQI', reason: waqiRes.reason?.message };
  const openAq = openAqRes.status === 'fulfilled' ? openAqRes.value : { available: false, source: 'OpenAQ', reason: openAqRes.reason?.message };
  const climateIndicators = wbRes.status === 'fulfilled' ? wbRes.value : { available: false, source: 'World Bank Open Data' };
  const globalAlerts = nasaRes.status === 'fulfilled' ? nasaRes.value : { available: false, source: 'NASA EONET v3', events: [] };

  const anyLiveLocationData = Boolean(weather.available || airQuality.available || waqi.available || openAq.available);

  const response = {
    location: { city, country, countryCode, lat: numLat, lng: numLng },
    anyLocationDataAvailable: anyLiveLocationData || Boolean(climateIndicators.available),
    unavailableMessage: !anyLiveLocationData && !climateIndicators.available
      ? 'Environmental data is currently unavailable for this location.'
      : null,
    fetchedAt: new Date().toISOString(),
    weather,
    airQuality,
    groundStations: {
      waqi,
      openAq
    },
    climateIndicators,
    globalAlerts
  };

  // Persist snapshot for auditability if live metrics exist
  if (hasCoords && anyLiveLocationData) {
    EnvironmentalData.create({
      locationKey,
      country,
      countryCode,
      city,
      coordinates: { lat: numLat, lng: numLng },
      source: airQuality.available ? airQuality.source : weather.source,
      dataType: 'live',
      coverage: 'city_grid',
      metrics: {
        aqi: airQuality.current?.usAqi ?? waqi.aqi ?? null,
        aqiScale: 'US AQI',
        pm25: airQuality.current?.pm25 ?? waqi.pm25 ?? null,
        pm10: airQuality.current?.pm10 ?? waqi.pm10 ?? null,
        temperatureC: weather.current?.temperatureC ?? null,
        humidityPercent: weather.current?.humidityPercent ?? null,
        windSpeedKmh: weather.current?.windSpeedKmh ?? null,
        weatherDescription: weather.current?.weatherDescription ?? null,
        co2PerCapitaTonnes: climateIndicators.indicators?.co2PerCapitaTonnes?.latestValue ?? null,
        co2Year: climateIndicators.indicators?.co2PerCapitaTonnes?.latestYear ?? null
      }
    }).catch(() => {});
  }

  appCache.set(cacheKey, response, 600);
  return response;
}

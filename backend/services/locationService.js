import { env } from '../config/env.js';
import { COUNTRY_GRID_FACTORS_KG_PER_KWH } from '../utils/carbonFactors.js';
import { appCache, fetchJsonWithTimeout } from './cache.js';

// Comprehensive global country catalog (ISO 3166-1 alpha-2) with representative hub coordinates
// Users can also search ANY city/town/village worldwide via live geocoding.
export const COUNTRIES_CATALOG = [
  { code: 'AF', name: 'Afghanistan', region: 'Asia', lat: 34.5553, lng: 69.2075 },
  { code: 'AR', name: 'Argentina', region: 'South America', lat: -34.6037, lng: -58.3816 },
  { code: 'AU', name: 'Australia', region: 'Oceania', lat: -33.8688, lng: 151.2093 },
  { code: 'AT', name: 'Austria', region: 'Europe', lat: 48.2082, lng: 16.3738 },
  { code: 'BD', name: 'Bangladesh', region: 'Asia', lat: 23.8103, lng: 90.4125 },
  { code: 'BE', name: 'Belgium', region: 'Europe', lat: 50.8503, lng: 4.3517 },
  { code: 'BR', name: 'Brazil', region: 'South America', lat: -23.5505, lng: -46.6333 },
  { code: 'CA', name: 'Canada', region: 'North America', lat: 43.6532, lng: -79.3832 },
  { code: 'CL', name: 'Chile', region: 'South America', lat: -33.4489, lng: -70.6693 },
  { code: 'CN', name: 'China', region: 'Asia', lat: 39.9042, lng: 116.4074 },
  { code: 'CO', name: 'Colombia', region: 'South America', lat: 4.711, lng: -74.0721 },
  { code: 'CR', name: 'Costa Rica', region: 'North America', lat: 9.9281, lng: -84.0907 },
  { code: 'DK', name: 'Denmark', region: 'Europe', lat: 55.6761, lng: 12.5683 },
  { code: 'EG', name: 'Egypt', region: 'Africa', lat: 30.0444, lng: 31.2357 },
  { code: 'ET', name: 'Ethiopia', region: 'Africa', lat: 9.032, lng: 38.7469 },
  { code: 'FI', name: 'Finland', region: 'Europe', lat: 60.1699, lng: 24.9384 },
  { code: 'FR', name: 'France', region: 'Europe', lat: 48.8566, lng: 2.3522 },
  { code: 'DE', name: 'Germany', region: 'Europe', lat: 52.52, lng: 13.405 },
  { code: 'GH', name: 'Ghana', region: 'Africa', lat: 5.6037, lng: -0.187 },
  { code: 'GR', name: 'Greece', region: 'Europe', lat: 37.9838, lng: 23.7275 },
  { code: 'IS', name: 'Iceland', region: 'Europe', lat: 64.1466, lng: -21.9426 },
  { code: 'IN', name: 'India', region: 'Asia', lat: 28.6139, lng: 77.209 },
  { code: 'ID', name: 'Indonesia', region: 'Asia', lat: -6.2088, lng: 106.8456 },
  { code: 'IE', name: 'Ireland', region: 'Europe', lat: 53.3498, lng: -6.2603 },
  { code: 'IT', name: 'Italy', region: 'Europe', lat: 41.9028, lng: 12.4964 },
  { code: 'JP', name: 'Japan', region: 'Asia', lat: 35.6762, lng: 139.6503 },
  { code: 'KE', name: 'Kenya', region: 'Africa', lat: -1.2921, lng: 36.8219 },
  { code: 'MY', name: 'Malaysia', region: 'Asia', lat: 3.139, lng: 101.6869 },
  { code: 'MX', name: 'Mexico', region: 'North America', lat: 19.4326, lng: -99.1332 },
  { code: 'MA', name: 'Morocco', region: 'Africa', lat: 33.9716, lng: -6.8498 },
  { code: 'NP', name: 'Nepal', region: 'Asia', lat: 27.7172, lng: 85.324 },
  { code: 'NL', name: 'Netherlands', region: 'Europe', lat: 52.3676, lng: 4.9041 },
  { code: 'NZ', name: 'New Zealand', region: 'Oceania', lat: -36.8485, lng: 174.7633 },
  { code: 'NG', name: 'Nigeria', region: 'Africa', lat: 6.5244, lng: 3.3792 },
  { code: 'NO', name: 'Norway', region: 'Europe', lat: 59.9139, lng: 10.7522 },
  { code: 'PK', name: 'Pakistan', region: 'Asia', lat: 33.6844, lng: 73.0479 },
  { code: 'PE', name: 'Peru', region: 'South America', lat: -12.0464, lng: -77.0428 },
  { code: 'PH', name: 'Philippines', region: 'Asia', lat: 14.5995, lng: 120.9842 },
  { code: 'PL', name: 'Poland', region: 'Europe', lat: 52.2297, lng: 21.0122 },
  { code: 'PT', name: 'Portugal', region: 'Europe', lat: 38.7223, lng: -9.1393 },
  { code: 'SG', name: 'Singapore', region: 'Asia', lat: 1.3521, lng: 103.8198 },
  { code: 'ZA', name: 'South Africa', region: 'Africa', lat: -26.2041, lng: 28.0473 },
  { code: 'KR', name: 'South Korea', region: 'Asia', lat: 37.5665, lng: 126.978 },
  { code: 'ES', name: 'Spain', region: 'Europe', lat: 40.4168, lng: -3.7038 },
  { code: 'LK', name: 'Sri Lanka', region: 'Asia', lat: 6.9271, lng: 79.8612 },
  { code: 'SE', name: 'Sweden', region: 'Europe', lat: 59.3293, lng: 18.0686 },
  { code: 'CH', name: 'Switzerland', region: 'Europe', lat: 47.3769, lng: 8.5417 },
  { code: 'TZ', name: 'Tanzania', region: 'Africa', lat: -6.7924, lng: 39.2083 },
  { code: 'TH', name: 'Thailand', region: 'Asia', lat: 13.7563, lng: 100.5018 },
  { code: 'TR', name: 'Turkey', region: 'Europe/Asia', lat: 41.0082, lng: 28.9784 },
  { code: 'AE', name: 'United Arab Emirates', region: 'Asia', lat: 25.2048, lng: 55.2708 },
  { code: 'GB', name: 'United Kingdom', region: 'Europe', lat: 51.5074, lng: -0.1278 },
  { code: 'US', name: 'United States', region: 'North America', lat: 40.7128, lng: -74.006 },
  { code: 'VN', name: 'Vietnam', region: 'Asia', lat: 21.0285, lng: 105.8542 }
].map((c) => ({
  ...c,
  gridFactorKgPerKwh: (COUNTRY_GRID_FACTORS_KG_PER_KWH[c.code] || COUNTRY_GRID_FACTORS_KG_PER_KWH.GLOBAL).factor
}));

export async function searchWorldwideLocations(query, countryCode = '') {
  const cleanQuery = (query || '').trim();
  if (cleanQuery.length < 2) return [];

  const cacheKey = `geo_search:${cleanQuery.toLowerCase()}:${countryCode.toUpperCase()}`;
  const cached = appCache.get(cacheKey);
  if (cached) return cached;

  const results = [];

  // Primary: Open-Meteo Geocoding API (fast, no API key required, supports worldwide places)
  try {
    const params = new URLSearchParams({
      name: cleanQuery,
      count: '12',
      language: 'en',
      format: 'json'
    });
    if (countryCode) params.set('countryCode', countryCode.toUpperCase());

    const data = await fetchJsonWithTimeout(`https://geocoding-api.open-meteo.com/v1/search?${params.toString()}`);
    if (Array.isArray(data.results)) {
      for (const item of data.results) {
        results.push({
          id: `om-${item.id}`,
          name: item.name,
          city: item.name,
          stateProvince: item.admin1 || '',
          country: item.country || '',
          countryCode: (item.country_code || '').toUpperCase(),
          lat: item.latitude,
          lng: item.longitude,
          timezone: item.timezone || 'UTC',
          population: item.population || null,
          source: 'Open-Meteo Geocoding'
        });
      }
    }
  } catch (err) {
    console.warn('[LocationService] Open-Meteo geocoding failed:', err.message);
  }

  // Fallback: OpenStreetMap Nominatim if Open-Meteo returned nothing
  if (results.length === 0) {
    try {
      const params = new URLSearchParams({
        q: cleanQuery,
        format: 'jsonv2',
        addressdetails: '1',
        limit: '8'
      });
      if (countryCode) params.set('countrycodes', countryCode.toLowerCase());

      const data = await fetchJsonWithTimeout(`https://nominatim.openstreetmap.org/search?${params.toString()}`, {
        headers: {
          'User-Agent': env.nominatimUserAgent,
          Accept: 'application/json'
        }
      });
      if (Array.isArray(data)) {
        for (const item of data) {
          const addr = item.address || {};
          results.push({
            id: `osm-${item.place_id}`,
            name: item.name || addr.city || addr.town || addr.village || item.display_name,
            city: addr.city || addr.town || addr.village || addr.municipality || item.name || '',
            stateProvince: addr.state || addr.province || addr.region || '',
            country: addr.country || '',
            countryCode: (addr.country_code || '').toUpperCase(),
            lat: Number(item.lat),
            lng: Number(item.lon),
            timezone: 'UTC',
            population: null,
            source: 'OpenStreetMap Nominatim'
          });
        }
      }
    } catch (err) {
      console.warn('[LocationService] Nominatim geocoding failed:', err.message);
    }
  }

  appCache.set(cacheKey, results, 3600);
  return results;
}

export async function reverseGeocodeCoordinates(lat, lng) {
  const numLat = Number(lat);
  const numLng = Number(lng);
  if (Number.isNaN(numLat) || Number.isNaN(numLng)) {
    throw new Error('Invalid coordinates for reverse geocoding');
  }

  const cacheKey = `rev_geo:${numLat.toFixed(3)},${numLng.toFixed(3)}`;
  const cached = appCache.get(cacheKey);
  if (cached) return cached;

  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${numLat}&lon=${numLng}&addressdetails=1`;
  const data = await fetchJsonWithTimeout(url, {
    headers: {
      'User-Agent': env.nominatimUserAgent,
      Accept: 'application/json'
    }
  });

  const addr = data.address || {};
  const resolved = {
    city: addr.city || addr.town || addr.village || addr.municipality || addr.county || '',
    stateProvince: addr.state || addr.province || addr.region || '',
    country: addr.country || '',
    countryCode: (addr.country_code || '').toUpperCase(),
    displayName: data.display_name || '',
    lat: numLat,
    lng: numLng,
    source: 'OpenStreetMap Nominatim'
  };

  appCache.set(cacheKey, resolved, 3600);
  return resolved;
}

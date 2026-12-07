import { appCache, fetchJsonWithTimeout } from './cache.js';

const CATEGORY_MAP = [
  { match: (t) => t.leisure === 'park', category: 'park' },
  { match: (t) => t.leisure === 'garden', category: 'garden' },
  { match: (t) => t.landuse === 'forest' || t.natural === 'wood', category: 'forest' },
  { match: (t) => t.boundary === 'protected_area' || t.leisure === 'nature_reserve', category: 'protected_area' },
  { match: (t) => t.amenity === 'recycling', category: 'recycling' },
  { match: (t) => t.amenity === 'waste_disposal' || t.amenity === 'waste_transfer_station', category: 'waste_collection' },
  { match: (t) => t.power === 'generator' && ['solar', 'wind', 'hydro'].includes(t['generator:source']), category: 'renewable_energy' },
  { match: (t) => t.railway === 'station' || t.railway === 'subway_entrance' || t.station === 'subway', category: 'public_transport' }
];

function classifyOsmElement(tags = {}) {
  for (const rule of CATEGORY_MAP) {
    if (rule.match(tags)) return rule.category;
  }
  return 'green_space';
}

export async function fetchVerifiedOsmFeatures({ lat, lng, radiusMeters = 2500 }) {
  const numLat = Number(lat);
  const numLng = Number(lng);
  if (Number.isNaN(numLat) || Number.isNaN(numLng)) {
    return { available: false, features: [], source: 'OpenStreetMap (Overpass API)' };
  }

  const clampedRadius = Math.min(Math.max(Number(radiusMeters) || 2500, 1000), 6000);
  const cacheKey = `osm_features:${numLat.toFixed(2)},${numLng.toFixed(2)}:${clampedRadius}`;
  const cached = appCache.get(cacheKey);
  if (cached) return cached;

  const query = `
[out:json][timeout:12];
(
  nwr["leisure"~"park|garden|nature_reserve"](around:${clampedRadius},${numLat},${numLng});
  nwr["landuse"="forest"](around:${clampedRadius},${numLat},${numLng});
  node["amenity"="recycling"](around:${clampedRadius},${numLat},${numLng});
  node["railway"~"station|subway_entrance"](around:${clampedRadius},${numLat},${numLng});
  nwr["power"="generator"]["generator:source"~"solar|wind|hydro"](around:${clampedRadius},${numLat},${numLng});
);
out center 45;
`;

  const endpoints = [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter'
  ];

  let lastErr = null;
  for (const endpoint of endpoints) {
    try {
      const data = await fetchJsonWithTimeout(
        endpoint,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
          body: `data=${encodeURIComponent(query)}`
        },
        13000
      );

      const elements = Array.isArray(data.elements) ? data.elements : [];
      const features = elements
        .map((el) => {
          const elLat = el.lat ?? el.center?.lat;
          const elLng = el.lon ?? el.center?.lon;
          if (typeof elLat !== 'number' || typeof elLng !== 'number') return null;
          const tags = el.tags || {};
          const category = classifyOsmElement(tags);
          const name = tags.name || tags['name:en'] || `${category.replace(/_/g, ' ')} (OSM #${el.id})`;
          return {
            _id: `osm-${el.type}-${el.id}`,
            name,
            category,
            description: tags.description || tags.operator || 'Verified OpenStreetMap public geographic feature.',
            coordinates: { lat: elLat, lng: elLng },
            verificationStatus: 'verified',
            sourceAttribution: 'OpenStreetMap (Verified OSM Dataset)',
            isExternalOsm: true
          };
        })
        .filter(Boolean)
        .slice(0, 45);

      const result = {
        available: true,
        source: 'OpenStreetMap (Overpass API)',
        fetchedAt: new Date().toISOString(),
        features
      };
      appCache.set(cacheKey, result, 1800);
      return result;
    } catch (err) {
      lastErr = err;
    }
  }

  return {
    available: false,
    source: 'OpenStreetMap (Overpass API)',
    reason: lastErr?.message || 'Overpass query failed',
    features: []
  };
}

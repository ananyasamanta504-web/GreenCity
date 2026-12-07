import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { AlertCircle, CheckCircle2, Flag, MapPin, PlusCircle, Trees } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLocationContext } from '../context/LocationContext';
import { apiRequest } from '../services/api';
import ModalDialog from '../components/ModalDialog';

// Fix default Leaflet marker icon paths in Vite bundles using inline SVG DivIcons
function createMarkerIcon(color, border = '#ffffff') {
  return L.divIcon({
    className: 'custom-gc-pin',
    html: `<span style="display:block;width:18px;height:18px;border-radius:9999px;background:${color};border:3px solid ${border};box-shadow:0 2px 6px rgba(0,0,0,0.35);"></span>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9]
  });
}

const VERIFIED_ICON = createMarkerIcon('#14532D');
const OSM_ICON = createMarkerIcon('#10B981');
const PENDING_ICON = createMarkerIcon('#F59E0B');
const DRIVE_ICON = createMarkerIcon('#0284C7');

const MAP_CATEGORIES = [
  { value: 'all', label: 'All Categories' },
  { value: 'park', label: 'Parks' },
  { value: 'forest', label: 'Forests' },
  { value: 'garden', label: 'Gardens' },
  { value: 'protected_area', label: 'Protected Natural Areas' },
  { value: 'green_space', label: 'Green Spaces' },
  { value: 'tree_plantation', label: 'Tree Plantation Activities' },
  { value: 'recycling', label: 'Recycling Locations' },
  { value: 'waste_collection', label: 'Waste Collection' },
  { value: 'renewable_energy', label: 'Renewable Energy Projects' },
  { value: 'public_transport', label: 'Public Transport' }
];

function MapViewportSync({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom, { animate: true });
  }, [center, zoom, map]);
  return null;
}

function MapClickPicker({ onPick }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng);
    }
  });
  return null;
}

export default function WorldGreenMapPage() {
  const { isAuthenticated } = useAuth();
  const { viewMode, selectedCountry, selectedCity, activeCoordinates, countries } = useLocationContext();

  const [category, setCategory] = useState('all');
  const [locations, setLocations] = useState([]);
  const [drives, setDrives] = useState([]);
  const [osmMeta, setOsmMeta] = useState(null);
  const [loading, setLoading] = useState(true);

  const [suggestOpen, setSuggestOpen] = useState(false);
  const [suggestStatus, setSuggestStatus] = useState('');
  const [reportTarget, setReportTarget] = useState(null);
  const [reportReason, setReportReason] = useState('');

  // Suggest location form
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('park');
  const [formCountry, setFormCountry] = useState(selectedCountry?.name || '');
  const [formCity, setFormCity] = useState(selectedCity?.city || '');
  const [formDescription, setFormDescription] = useState('');
  const [formLat, setFormLat] = useState(activeCoordinates.lat);
  const [formLng, setFormLng] = useState(activeCoordinates.lng);

  const mapZoom = viewMode === 'city' ? 12 : viewMode === 'country' ? 5 : 2;

  const loadMapData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ category });
      if (selectedCountry?.name && viewMode !== 'global') {
        params.set('country', selectedCountry.name);
      }
      if (viewMode === 'city' && selectedCity) {
        params.set('lat', String(selectedCity.lat));
        params.set('lng', String(selectedCity.lng));
        params.set('includeOsm', 'true');
      } else {
        params.set('includeOsm', 'false');
      }

      const data = await apiRequest(`/map/locations?${params.toString()}`);
      setLocations(data.locations || []);
      setDrives(data.drives || []);
      setOsmMeta(data.osmMeta || null);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = 'World Green Map | GreenCity';
    loadMapData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, viewMode, selectedCountry?.name, selectedCity?.city]);

  useEffect(() => {
    setFormLat(activeCoordinates.lat);
    setFormLng(activeCoordinates.lng);
    if (selectedCountry?.name) setFormCountry(selectedCountry.name);
    if (selectedCity?.city) setFormCity(selectedCity.city);
  }, [activeCoordinates.lat, activeCoordinates.lng, selectedCountry?.name, selectedCity?.city]);

  const handleSuggestSubmit = async (e) => {
    e.preventDefault();
    setSuggestStatus('');
    try {
      const res = await apiRequest('/map/locations/suggest', {
        method: 'POST',
        body: JSON.stringify({
          name: formName,
          category: formCategory,
          country: formCountry,
          city: formCity,
          description: formDescription,
          lat: Number(formLat),
          lng: Number(formLng)
        })
      });
      setSuggestStatus(res.notice);
      setFormName('');
      setFormDescription('');
      setSuggestOpen(false);
      loadMapData();
    } catch (err) {
      setSuggestStatus(err.message);
    }
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    if (!reportTarget) return;
    try {
      await apiRequest('/community/reports', {
        method: 'POST',
        body: JSON.stringify({
          targetType: 'green_location',
          targetId: reportTarget._id,
          reason: reportReason
        })
      });
      setReportTarget(null);
      setReportReason('');
      setSuggestStatus('Report submitted to GreenCity moderators.');
    } catch (err) {
      setSuggestStatus(err.message || 'Unable to submit report.');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-[#14532D]">World Green Map</h1>
          <p className="mt-1 text-sm text-slate-600">
            Explore verified OpenStreetMap green infrastructure, GreenCity verified entries, plantation drives, and community suggestions worldwide.
          </p>
        </div>

        {isAuthenticated ? (
          <button
            type="button"
            onClick={() => setSuggestOpen(true)}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#14532D] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-900"
          >
            <PlusCircle className="h-4 w-4 text-[#10B981]" />
            Suggest Green Location
          </button>
        ) : (
          <Link
            to="/login"
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-[#14532D] bg-white px-4 py-2.5 text-sm font-bold text-[#14532D]"
          >
            Login to Suggest a Location
          </Link>
        )}
      </div>

      {/* Filter & Legend Bar */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-100 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="map-cat-filter" className="text-xs font-bold text-[#14532D]">
            Category:
          </label>
          <select
            id="map-cat-filter"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm"
          >
            {MAP_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
          <span className="text-xs text-slate-500">
            {loading ? 'Loading map features...' : `${locations.length} locations • ${drives.length} plantation drives`}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-700">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#14532D]" /> Verified DB
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#10B981]" /> Verified OpenStreetMap
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#F59E0B]" /> Community Pending
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#0284C7]" /> Plantation Drive
          </span>
        </div>
      </div>

      {suggestStatus && (
        <div role="status" className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-[#14532D]">
          {suggestStatus}
        </div>
      )}

      {viewMode !== 'city' && (
        <p className="mt-3 text-xs text-slate-600">
          Tip: Search any city in the top location bar to query live OpenStreetMap parks, forests, recycling stations, and transit hubs around that city.
        </p>
      )}

      {osmMeta && viewMode === 'city' && !osmMeta.available && (
        <p className="mt-3 text-xs text-amber-800">
          Live OpenStreetMap Overpass query timed out or had no matches ({osmMeta.reason || 'try zooming or refreshing'}). Database locations remain visible.
        </p>
      )}

      {/* Interactive Leaflet Map */}
      <div className="mt-4 overflow-hidden rounded-2xl border border-emerald-200 shadow-sm">
        <MapContainer
          center={[activeCoordinates.lat, activeCoordinates.lng]}
          zoom={mapZoom}
          scrollWheelZoom
          className="h-[520px] w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapViewportSync center={[activeCoordinates.lat, activeCoordinates.lng]} zoom={mapZoom} />
          <MapClickPicker
            onPick={(latlng) => {
              setFormLat(Number(latlng.lat.toFixed(5)));
              setFormLng(Number(latlng.lng.toFixed(5)));
            }}
          />

          {locations.map((loc) => {
            const icon = loc.isExternalOsm
              ? OSM_ICON
              : loc.verificationStatus === 'verified'
                ? VERIFIED_ICON
                : PENDING_ICON;
            return (
              <Marker key={loc._id} position={[loc.coordinates.lat, loc.coordinates.lng]} icon={icon}>
                <Popup>
                  <div className="max-w-xs space-y-1.5 text-xs">
                    <span
                      className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-bold ${
                        loc.verificationStatus === 'verified'
                          ? 'bg-emerald-100 text-emerald-900'
                          : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {loc.verificationStatus === 'verified' ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <AlertCircle className="h-3 w-3" />
                      )}
                      {loc.verificationStatus === 'verified'
                        ? 'Verified'
                        : 'Community Submitted (Unverified)'}
                    </span>
                    <h3 className="text-sm font-bold text-[#14532D]">{loc.name}</h3>
                    <p className="capitalize text-slate-600">
                      {loc.category.replace(/_/g, ' ')}
                      {loc.city || loc.country ? ` • ${[loc.city, loc.country].filter(Boolean).join(', ')}` : ''}
                    </p>
                    {loc.description && <p className="text-slate-700">{loc.description}</p>}
                    <p className="text-[10px] text-slate-500">Source: {loc.sourceAttribution}</p>
                    {!loc.isExternalOsm && (
                      <button
                        type="button"
                        onClick={() => setReportTarget(loc)}
                        className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-red-700 hover:underline"
                      >
                        <Flag className="h-3 w-3" /> Report entry
                      </button>
                    )}
                  </div>
                </Popup>
              </Marker>
            );
          })}

          {drives.map((drive) => (
            <Marker
              key={`drive-${drive._id}`}
              position={[drive.coordinates.lat, drive.coordinates.lng]}
              icon={DRIVE_ICON}
            >
              <Popup>
                <div className="max-w-xs space-y-1 text-xs">
                  <span className="inline-flex items-center gap-1 rounded bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-sky-900">
                    <Trees className="h-3 w-3" /> Plantation Drive
                  </span>
                  <h3 className="text-sm font-bold text-[#14532D]">{drive.title}</h3>
                  <p className="text-slate-600">
                    {drive.city}, {drive.country}
                  </p>
                  <p className="text-slate-700">{drive.description}</p>
                  <p className="font-semibold text-emerald-800">
                    Target: {drive.targetTrees} trees ({drive.treesPlanted} planted)
                  </p>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {/* Suggest Green Location Modal */}
      <ModalDialog open={suggestOpen} onClose={() => setSuggestOpen(false)} title="Suggest a Green Location Worldwide">
        <form onSubmit={handleSuggestSubmit} className="space-y-3 text-sm">
          <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-900">
            Community submissions are publicly labeled <strong>Unverified</strong> until reviewed by a GreenCity administrator. Click anywhere on the map beforehand to pre-fill coordinates.
          </p>
          <div>
            <label htmlFor="loc-name" className="block text-xs font-semibold text-slate-700">
              Location Name
            </label>
            <input
              id="loc-name"
              type="text"
              required
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="loc-cat" className="block text-xs font-semibold text-slate-700">
                Category
              </label>
              <select
                id="loc-cat"
                value={formCategory}
                onChange={(e) => setFormCategory(e.target.value)}
                className="mt-1 h-11 w-full rounded-xl border border-slate-300 bg-white px-3"
              >
                {MAP_CATEGORIES.filter((c) => c.value !== 'all').map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="loc-country" className="block text-xs font-semibold text-slate-700">
                Country
              </label>
              <input
                id="loc-country"
                type="text"
                required
                list="countries-datalist"
                value={formCountry}
                onChange={(e) => setFormCountry(e.target.value)}
                className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3"
              />
              <datalist id="countries-datalist">
                {countries.map((c) => (
                  <option key={c.code} value={c.name} />
                ))}
              </datalist>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="loc-city" className="block text-xs font-semibold text-slate-700">
                City
              </label>
              <input
                id="loc-city"
                type="text"
                value={formCity}
                onChange={(e) => setFormCity(e.target.value)}
                className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3"
              />
            </div>
            <div>
              <label htmlFor="loc-lat" className="block text-xs font-semibold text-slate-700">
                Latitude
              </label>
              <input
                id="loc-lat"
                type="number"
                step="any"
                required
                value={formLat}
                onChange={(e) => setFormLat(e.target.value)}
                className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3"
              />
            </div>
            <div>
              <label htmlFor="loc-lng" className="block text-xs font-semibold text-slate-700">
                Longitude
              </label>
              <input
                id="loc-lng"
                type="number"
                step="any"
                required
                value={formLng}
                onChange={(e) => setFormLng(e.target.value)}
                className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3"
              />
            </div>
          </div>
          <div>
            <label htmlFor="loc-desc" className="block text-xs font-semibold text-slate-700">
              Description
            </label>
            <textarea
              id="loc-desc"
              rows={3}
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 p-3"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setSuggestOpen(false)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#14532D] px-5 py-2 text-xs font-bold text-white"
            >
              <MapPin className="h-3.5 w-3.5" /> Submit for Review
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Report Modal */}
      <ModalDialog open={Boolean(reportTarget)} onClose={() => setReportTarget(null)} title="Report Map Entry">
        <form onSubmit={handleReportSubmit} className="space-y-3 text-sm">
          <p className="text-xs text-slate-600">
            Reporting: <strong>{reportTarget?.name}</strong>
          </p>
          <div>
            <label htmlFor="report-reason" className="block text-xs font-semibold text-slate-700">
              Reason for report
            </label>
            <textarea
              id="report-reason"
              required
              minLength={5}
              rows={3}
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              placeholder="Explain why this location is inaccurate or inappropriate..."
              className="mt-1 w-full rounded-xl border border-slate-300 p-3"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setReportTarget(null)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold"
            >
              Cancel
            </button>
            <button type="submit" className="rounded-xl bg-red-700 px-4 py-2 text-xs font-bold text-white">
              Submit Report
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}

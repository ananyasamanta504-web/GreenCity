import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CloudSun,
  Database,
  Droplets,
  Flame,
  RefreshCw,
  Thermometer,
  Wind
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { useLocationContext } from '../context/LocationContext';
import { useI18n } from '../context/I18nContext';
import { apiRequest } from '../services/api';

const AQI_BADGE_CLASSES = {
  good: 'bg-emerald-100 text-emerald-900',
  moderate: 'bg-amber-100 text-amber-900',
  sensitive: 'bg-orange-100 text-orange-900',
  unhealthy: 'bg-red-100 text-red-900',
  very_unhealthy: 'bg-purple-100 text-purple-900',
  hazardous: 'bg-rose-200 text-rose-950',
  unknown: 'bg-slate-100 text-slate-700'
};

export default function GlobalDashboardPage() {
  const { viewMode, selectedCountry, selectedCity, activeCoordinates, activeLabel } = useLocationContext();
  const { t, formatNumber, formatDateTime, unitSystem } = useI18n();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (viewMode !== 'global') {
        params.set('lat', String(activeCoordinates.lat));
        params.set('lng', String(activeCoordinates.lng));
      } else {
        // Global view displays representative reference monitoring for Greenwich / Global Alerts unless a city/country is selected
        params.set('lat', '51.4779');
        params.set('lng', '0.0015');
      }
      if (selectedCity?.city) params.set('city', selectedCity.city);
      if (selectedCountry?.name) params.set('country', selectedCountry.name);
      if (selectedCountry?.code) params.set('countryCode', selectedCountry.code);

      const res = await apiRequest(`/environment/overview?${params.toString()}`);
      setData(res);
    } catch (err) {
      setError(err.message || 'Unable to load environmental monitoring data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = 'Global Environmental Dashboard | GreenCity';
    fetchDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewMode, selectedCountry?.code, selectedCity?.city, activeCoordinates.lat, activeCoordinates.lng]);

  const convertTemp = (c) => {
    if (c === null || c === undefined) return '—';
    if (unitSystem === 'imperial') return `${formatNumber((c * 9) / 5 + 32, { maximumFractionDigits: 1 })} °F`;
    return `${formatNumber(c, { maximumFractionDigits: 1 })} °C`;
  };

  const aq = data?.airQuality;
  const weather = data?.weather;
  const wb = data?.climateIndicators;
  const aqiLevel = aq?.current?.aqiCategory?.level || 'unknown';

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-[#14532D]">Global Environmental Data Dashboard</h1>
          <p className="mt-1 text-sm text-slate-600">
            Monitoring scope: <strong className="text-[#14532D]">{activeLabel}</strong>
            {viewMode === 'global' && ' (Select a country or search any city above for local live telemetry)'}
          </p>
        </div>

        <button
          type="button"
          onClick={fetchDashboard}
          disabled={loading}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#14532D] px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-900 disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh Live Data
        </button>
      </div>

      {error && (
        <div role="alert" className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          {error}
        </div>
      )}

      {data?.unavailableMessage && (
        <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm font-medium text-amber-900">
          {t('common.unavailableData')}
        </div>
      )}

      {/* Primary Live Metrics Grid */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold tracking-wide text-slate-500 uppercase">Air Quality (US AQI)</span>
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${AQI_BADGE_CLASSES[aqiLevel]}`}>
              {aq?.available ? aq.current.aqiCategory?.label : 'Unavailable'}
            </span>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-[#14532D]">
            {loading ? '...' : aq?.available && aq.current.usAqi !== null ? formatNumber(aq.current.usAqi) : '—'}
          </p>
          <p className="mt-2 text-xs text-slate-500">
            {aq?.available ? `EU AQI: ${aq.current.europeanAqi ?? '—'} • ${aq.source}` : t('common.unavailableData')}
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold tracking-wide text-slate-500 uppercase">Particulate Matter</span>
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-[#14532D]">
              {aq?.available ? t('common.live') : 'N/A'}
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-4">
            <div>
              <span className="text-xs text-slate-500">PM2.5</span>
              <p className="text-2xl font-extrabold text-[#14532D]">
                {aq?.available && aq.current.pm25 !== null ? `${aq.current.pm25} µg/m³` : '—'}
              </p>
            </div>
            <div>
              <span className="text-xs text-slate-500">PM10</span>
              <p className="text-2xl font-extrabold text-slate-800">
                {aq?.available && aq.current.pm10 !== null ? `${aq.current.pm10} µg/m³` : '—'}
              </p>
            </div>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Coverage: {aq?.coverage || 'city_grid'} • {aq?.timestamp ? formatDateTime(aq.timestamp) : '—'}
          </p>
        </div>

        <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold tracking-wide text-slate-500 uppercase">Temperature & Weather</span>
            <CloudSun className="h-5 w-5 text-sky-600" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-[#14532D]">
            {loading ? '...' : weather?.available ? convertTemp(weather.current.temperatureC) : '—'}
          </p>
          <p className="mt-1 text-sm font-medium text-slate-700">
            {weather?.available ? weather.current.weatherDescription : t('common.unavailableData')}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {weather?.source || 'Open-Meteo Weather'}
          </p>
        </div>

        <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold tracking-wide text-slate-500 uppercase">Humidity & Wind</span>
            <Wind className="h-5 w-5 text-[#10B981]" />
          </div>
          <div className="mt-3 flex items-baseline gap-5">
            <div className="flex items-center gap-1.5">
              <Droplets className="h-4 w-4 text-sky-600" />
              <span className="text-2xl font-extrabold text-slate-900">
                {weather?.available ? `${weather.current.humidityPercent}%` : '—'}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Thermometer className="h-4 w-4 text-emerald-600" />
              <span className="text-xl font-bold text-slate-700">
                {weather?.available ? `${weather.current.windSpeedKmh} km/h` : '—'}
              </span>
            </div>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Updated: {weather?.timestamp ? formatDateTime(weather.timestamp) : '—'}
          </p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* 24h Air Quality Trend */}
        <section className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#14532D]">24-Hour PM2.5 & PM10 Trend</h2>
              <p className="text-xs text-slate-500">Source: {aq?.source || 'Open-Meteo Air Quality'}</p>
            </div>
            <span className="rounded-md bg-[#DCFCE7] px-2.5 py-1 text-xs font-bold text-[#14532D]">
              {t('common.live')}
            </span>
          </div>

          {aq?.hourlyTrend?.length > 0 ? (
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={aq.hourlyTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} unit=" µg" />
                  <Tooltip />
                  <Area type="monotone" dataKey="pm25" name="PM2.5 (µg/m³)" stroke="#14532D" fill="#DCFCE7" strokeWidth={2} />
                  <Area type="monotone" dataKey="pm10" name="PM10 (µg/m³)" stroke="#0284C7" fill="#BAE6FD" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="mt-8 text-center text-sm text-slate-500">{t('common.unavailableData')}</p>
          )}
        </section>

        {/* 7-Day Temperature Forecast */}
        <section className="rounded-2xl border border-sky-100 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#14532D]">7-Day Temperature Range (°C)</h2>
              <p className="text-xs text-slate-500">Source: {weather?.source || 'Open-Meteo Forecast'}</p>
            </div>
            <span className="rounded-md bg-sky-100 px-2.5 py-1 text-xs font-bold text-sky-900">
              Forecast
            </span>
          </div>

          {weather?.forecast7Day?.length > 0 ? (
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weather.forecast7Day}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} unit="°C" />
                  <Tooltip />
                  <Bar dataKey="maxTempC" name="Max °C" fill="#10B981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="minTempC" name="Min °C" fill="#0284C7" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="mt-8 text-center text-sm text-slate-500">{t('common.unavailableData')}</p>
          )}
        </section>
      </div>

      {/* Country Historical Indicators + Ground Station Attribution + Alerts */}
      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {/* World Bank Country Indicators */}
        <section className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-xs lg:col-span-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Database className="h-5 w-5 text-[#14532D]" />
              <h2 className="text-lg font-bold text-[#14532D]">National CO2 & Sustainability Indicators</h2>
            </div>
            <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
              {t('common.historical')} • World Bank Open Data
            </span>
          </div>

          {wb?.available ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-[#F8FAF5] p-4">
                <p className="text-xs font-semibold text-slate-500">CO2 per Capita</p>
                <p className="mt-1 text-2xl font-extrabold text-[#14532D]">
                  {wb.indicators.co2PerCapitaTonnes
                    ? `${wb.indicators.co2PerCapitaTonnes.latestValue} t`
                    : 'Unavailable'}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Year: {wb.indicators.co2PerCapitaTonnes?.latestYear || '—'}
                </p>
              </div>
              <div className="rounded-xl bg-[#DCFCE7]/50 p-4">
                <p className="text-xs font-semibold text-slate-500">Renewable Energy Share</p>
                <p className="mt-1 text-2xl font-extrabold text-[#14532D]">
                  {wb.indicators.renewableEnergyPercent
                    ? `${wb.indicators.renewableEnergyPercent.latestValue}%`
                    : 'Unavailable'}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Year: {wb.indicators.renewableEnergyPercent?.latestYear || '—'}
                </p>
              </div>
              <div className="rounded-xl bg-[#BAE6FD]/40 p-4">
                <p className="text-xs font-semibold text-slate-500">Forest Land Area</p>
                <p className="mt-1 text-2xl font-extrabold text-[#14532D]">
                  {wb.indicators.forestAreaPercent
                    ? `${wb.indicators.forestAreaPercent.latestValue}%`
                    : 'Unavailable'}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Year: {wb.indicators.forestAreaPercent?.latestYear || '—'}
                </p>
              </div>
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-600">
              Select a specific country or search a city in the top bar to view national World Bank historical CO2, renewable energy, and forest cover indicators.
            </p>
          )}

          {/* Ground Sensor Attribution */}
          <div className="mt-5 border-t border-slate-100 pt-4 text-xs text-slate-600">
            <p className="font-bold text-slate-800">Ground Sensor Providers Status:</p>
            <ul className="mt-1.5 space-y-1">
              <li>
                • <strong>WAQI:</strong>{' '}
                {data?.groundStations?.waqi?.available
                  ? `Live station "${data.groundStations.waqi.stationName}" (AQI ${data.groundStations.waqi.aqi})`
                  : data?.groundStations?.waqi?.reason || 'Not available for this location'}
              </li>
              <li>
                • <strong>OpenAQ v3:</strong>{' '}
                {data?.groundStations?.openAq?.available
                  ? `${data.groundStations.openAq.stations?.length} nearby sensors active`
                  : data?.groundStations?.openAq?.reason || 'Not available for this location'}
              </li>
            </ul>
          </div>
        </section>

        {/* Global Environmental Alerts */}
        <section className="rounded-2xl border border-amber-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
            <h2 className="text-lg font-bold text-[#14532D]">Global Natural Alerts</h2>
          </div>
          <p className="mt-1 text-xs text-slate-500">Source: NASA EONET v3</p>

          {data?.globalAlerts?.events?.length > 0 ? (
            <ul className="mt-4 space-y-3">
              {data.globalAlerts.events.slice(0, 5).map((ev) => (
                <li key={ev.id} className="rounded-xl bg-amber-50/70 p-3 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-amber-900">
                    <Flame className="h-3.5 w-3.5 shrink-0" />
                    <span>{ev.category}</span>
                  </div>
                  <p className="mt-1 font-medium text-slate-800">{ev.title}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-slate-500">No active alerts loaded right now.</p>
          )}
        </section>
      </div>
    </div>
  );
}

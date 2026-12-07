import { useEffect, useState } from 'react';
import { AlertTriangle, ExternalLink, Flame, Globe2, Leaf, Wind } from 'lucide-react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useLocationContext } from '../context/LocationContext';
import { useI18n } from '../context/I18nContext';
import { apiRequest } from '../services/api';

export default function ClimateEnvironmentPage() {
  const { selectedCountry } = useLocationContext();
  const { formatDate } = useI18n();

  const [alertsData, setAlertsData] = useState(null);
  const [countryData, setCountryData] = useState(null);
  const [loadingAlerts, setLoadingAlerts] = useState(true);
  const [loadingCountry, setLoadingCountry] = useState(false);

  useEffect(() => {
    document.title = 'Climate & Environment | GreenCity';
    apiRequest('/environment/alerts?limit=15')
      .then(setAlertsData)
      .catch(() => {})
      .finally(() => setLoadingAlerts(false));
  }, []);

  useEffect(() => {
    if (!selectedCountry?.code) {
      setCountryData(null);
      return;
    }
    setLoadingCountry(true);
    apiRequest(`/environment/country/${selectedCountry.code}`)
      .then(setCountryData)
      .catch(() => setCountryData(null))
      .finally(() => setLoadingCountry(false));
  }, [selectedCountry?.code]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-extrabold text-[#14532D]">Global Climate & Environmental Intelligence</h1>
      <p className="mt-1 text-sm text-slate-600">
        Live satellite-tracked natural events via NASA EONET and historical national climate indicators via World Bank Open Data.
      </p>

      {/* Country Climate Trends */}
      <section className="mt-8 rounded-2xl border border-emerald-100 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Globe2 className="h-5 w-5 text-[#14532D]" />
            <h2 className="text-xl font-bold text-[#14532D]">
              {selectedCountry
                ? `${selectedCountry.name} — Historical Climate & Energy Trends`
                : 'Select a Country Above for Historical National Trends'}
            </h2>
          </div>
          <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
            Source: World Bank Open Data (Historical)
          </span>
        </div>

        {loadingCountry ? (
          <p className="mt-6 text-sm text-slate-500">Fetching World Bank series...</p>
        ) : countryData?.available ? (
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl bg-[#F8FAF5] p-4">
              <h3 className="text-sm font-bold text-[#14532D]">CO2 Emissions (Metric Tonnes per Capita)</h3>
              {countryData.indicators.co2PerCapitaTonnes?.series?.length > 0 ? (
                <div className="mt-3 h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={countryData.indicators.co2PerCapitaTonnes.series}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="year" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Line type="monotone" dataKey="value" name="t CO2/capita" stroke="#14532D" strokeWidth={2.5} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="mt-4 text-xs text-slate-500">Series unavailable for this country.</p>
              )}
            </div>

            <div className="rounded-xl bg-[#DCFCE7]/40 p-4">
              <h3 className="text-sm font-bold text-[#14532D]">Renewable Energy Consumption (% of Total)</h3>
              {countryData.indicators.renewableEnergyPercent?.series?.length > 0 ? (
                <div className="mt-3 h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={countryData.indicators.renewableEnergyPercent.series}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="year" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} unit="%" />
                      <Tooltip />
                      <Line type="monotone" dataKey="value" name="Renewable %" stroke="#10B981" strokeWidth={2.5} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="mt-4 text-xs text-slate-500">Series unavailable for this country.</p>
              )}
            </div>
          </div>
        ) : (
          <p className="mt-4 text-sm text-slate-600">
            Choose any country from the top location selector to inspect multi-year World Bank CO2 emissions, renewable energy transition, and forest area percentages.
          </p>
        )}
      </section>

      {/* NASA EONET Live Feed */}
      <section className="mt-8 rounded-2xl border border-amber-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
            <h2 className="text-xl font-bold text-[#14532D]">Live Global Environmental Events (NASA EONET)</h2>
          </div>
          <span className="rounded-md bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900">
            Live Earth Observation
          </span>
        </div>

        {loadingAlerts ? (
          <p className="mt-4 text-sm text-slate-500">Loading NASA EONET global events...</p>
        ) : alertsData?.available ? (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {alertsData.events.map((ev) => (
              <article key={ev.id} className="flex flex-col justify-between rounded-xl border border-slate-200 bg-[#F8FAF5] p-4">
                <div>
                  <span className="inline-flex items-center gap-1 rounded bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                    <Flame className="h-3 w-3" /> {ev.category}
                  </span>
                  <h3 className="mt-2 font-bold text-slate-900">{ev.title}</h3>
                  <p className="mt-1 text-xs text-slate-600">
                    Observed: {ev.date ? formatDate(ev.date) : 'Ongoing'}
                    {ev.coordinates ? ` • Lat ${ev.coordinates.lat.toFixed(2)}, Lng ${ev.coordinates.lng.toFixed(2)}` : ''}
                  </p>
                </div>
                {ev.link && (
                  <a
                    href={ev.link}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#14532D] hover:underline"
                  >
                    NASA EONET Record <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </article>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-slate-600">
            NASA EONET live events feed is temporarily unreachable. Please retry shortly.
          </p>
        )}
      </section>

      {/* Sustainable Planning Pillars */}
      <section className="mt-8 grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-emerald-100 bg-[#DCFCE7]/40 p-6">
          <div className="flex items-center gap-2 font-bold text-[#14532D]">
            <Wind className="h-5 w-5" />
            <h2>Clean Energy & Urban Resilience</h2>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            Decarbonizing city grids, expanding rooftop solar, and protecting urban tree canopies reduce ambient heat-island spikes while lowering per-capita electricity emissions.
          </p>
        </div>
        <div className="rounded-2xl border border-sky-100 bg-[#BAE6FD]/35 p-6">
          <div className="flex items-center gap-2 font-bold text-[#14532D]">
            <Leaf className="h-5 w-5" />
            <h2>Biodiversity & Circular Waste Systems</h2>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            Preserving native wetlands, forests, and neighborhood parks alongside source-separated composting and recycling keeps methane out of landfills and strengthens local ecosystems.
          </p>
        </div>
      </section>
    </div>
  );
}

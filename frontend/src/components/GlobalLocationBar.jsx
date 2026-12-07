import { useEffect, useState } from 'react';
import { Compass, Globe, MapPin, Navigation, Search } from 'lucide-react';
import { useLocationContext } from '../context/LocationContext';
import { useI18n } from '../context/I18nContext';

export default function GlobalLocationBar() {
  const {
    countries,
    viewMode,
    selectedCountry,
    activeLabel,
    detecting,
    geoError,
    selectGlobalView,
    selectCountry,
    selectCityLocation,
    searchWorldwide,
    detectCurrentLocation
  } = useLocationContext();
  const { t } = useI18n();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const list = await searchWorldwide(trimmed, selectedCountry?.code || '');
        setResults(list);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 320);

    return () => clearTimeout(timer);
  }, [query, selectedCountry, searchWorldwide]);

  return (
    <section
      aria-label="Global Location Switcher"
      className="border-b border-emerald-200/80 bg-gradient-to-r from-[#DCFCE7]/60 via-white to-[#BAE6FD]/50"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        {/* View Mode Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-emerald-200 bg-white p-1 shadow-xs" role="group" aria-label="Scope view">
            <button
              type="button"
              onClick={selectGlobalView}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === 'global' ? 'bg-[#14532D] text-white' : 'text-slate-700 hover:bg-emerald-50'
              }`}
            >
              <Globe className="h-3.5 w-3.5" />
              {t('location.globalView')}
            </button>
            <button
              type="button"
              onClick={() => {
                if (selectedCountry) selectCountry(selectedCountry);
                else if (countries.length > 0) selectCountry(countries[0]);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === 'country' ? 'bg-[#14532D] text-white' : 'text-slate-700 hover:bg-emerald-50'
              }`}
            >
              <Compass className="h-3.5 w-3.5" />
              {t('location.countryView')}
            </button>
            <span
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                viewMode === 'city' ? 'bg-[#10B981] text-white' : 'text-slate-500'
              }`}
            >
              <MapPin className="h-3.5 w-3.5" />
              {t('location.cityView')}
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#14532D] ring-1 ring-emerald-200">
            <MapPin className="h-3.5 w-3.5 text-[#10B981]" />
            <span>{activeLabel}</span>
          </span>
        </div>

        {/* Country Dropdown + Worldwide Search + Geolocation */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div>
            <label htmlFor="global-country-select" className="visually-hidden">
              {t('location.selectCountry')}
            </label>
            <select
              id="global-country-select"
              value={selectedCountry?.code || ''}
              onChange={(e) => {
                if (!e.target.value) selectGlobalView();
                else selectCountry(e.target.value);
              }}
              className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 sm:w-48"
            >
              <option value="">All Countries (Global)</option>
              {countries.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="relative flex-1 sm:w-72">
            <label htmlFor="worldwide-city-search" className="visually-hidden">
              {t('location.searchPlaceholder')}
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="worldwide-city-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('location.searchPlaceholder')}
                className="h-10 w-full rounded-xl border border-slate-300 bg-white pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400"
              />
            </div>

            {(results.length > 0 || searching) && (
              <div className="absolute right-0 left-0 z-50 mt-1 max-h-64 overflow-y-auto rounded-xl border border-emerald-200 bg-white shadow-xl">
                {searching && <p className="px-3 py-2 text-xs text-slate-500">Searching worldwide...</p>}
                <ul role="listbox" aria-label="Worldwide location matches">
                  {results.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          selectCityLocation(item);
                          setQuery('');
                          setResults([]);
                        }}
                        className="flex w-full items-start justify-between gap-2 px-3 py-2.5 text-left text-sm transition hover:bg-[#DCFCE7]/60"
                      >
                        <div>
                          <span className="font-semibold text-slate-900">{item.name}</span>
                          <span className="block text-xs text-slate-600">
                            {[item.stateProvince, item.country].filter(Boolean).join(', ')}
                          </span>
                        </div>
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                          {item.countryCode}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={detectCurrentLocation}
            disabled={detecting}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3.5 text-xs font-semibold text-[#14532D] transition hover:bg-[#DCFCE7] disabled:opacity-60"
          >
            <Navigation className="h-3.5 w-3.5 text-[#10B981]" />
            {detecting ? t('location.detecting') : t('location.useMyLocation')}
          </button>
        </div>
      </div>

      {geoError && (
        <div className="mx-auto max-w-7xl px-4 pb-2 sm:px-6">
          <p role="status" className="text-xs font-medium text-amber-800">
            {geoError}
          </p>
        </div>
      )}
    </section>
  );
}

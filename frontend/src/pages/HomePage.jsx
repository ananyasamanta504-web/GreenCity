import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Calculator,
  CheckCircle2,
  Compass,
  Globe2,
  HeartHandshake,
  Info,
  MapPin,
  Sprout,
  Trees,
  Users
} from 'lucide-react';
import GlobalHeroIllustration from '../components/GlobalHeroIllustration';
import { useI18n } from '../context/I18nContext';
import { apiRequest } from '../services/api';

export default function HomePage() {
  const { t, formatNumber, formatDate } = useI18n();
  const [globalStats, setGlobalStats] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    document.title = 'GreenCity – One Earth, One Future';
    Promise.allSettled([
      apiRequest('/stats/global'),
      apiRequest('/environment/alerts?limit=4')
    ]).then(([statsRes, alertsRes]) => {
      if (statsRes.status === 'fulfilled') setGlobalStats(statsRes.value);
      if (alertsRes.status === 'fulfilled') setAlerts(alertsRes.value.events || []);
      setLoadingStats(false);
    });
  }, []);

  const stats = globalStats?.stats;
  const transparency = globalStats?.transparency;

  const statCards = [
    {
      label: t('stats.updates'),
      value: stats ? formatNumber(stats.globalEnvironmentalUpdates) : '—',
      icon: Activity,
      sub: stats?.environmentalUpdatesSource || 'NASA EONET Live Feed'
    },
    {
      label: t('stats.countries'),
      value: stats ? formatNumber(stats.participatingCountries) : '—',
      icon: Globe2,
      sub: 'Active registered & pledged nations'
    },
    {
      label: t('stats.pledges'),
      value: stats ? formatNumber(stats.communityPledges) : '—',
      icon: HeartHandshake,
      sub:
        transparency?.demoCounts?.pledges > 0
          ? `${stats.verifiedCommunityPledges} live + ${transparency.demoCounts.pledges} sample demo`
          : 'Verified database count'
    },
    {
      label: t('stats.locations'),
      value: stats ? formatNumber(stats.greenLocations) : '—',
      icon: MapPin,
      sub:
        transparency?.demoCounts?.greenLocations > 0
          ? `${stats.verifiedGreenLocations} live + ${transparency.demoCounts.greenLocations} sample demo`
          : 'Plus live OpenStreetMap layers'
    },
    {
      label: t('stats.plantations'),
      value: stats ? formatNumber(stats.plantationActivities) : '—',
      icon: Trees,
      sub:
        transparency?.demoCounts?.plantationDrives > 0
          ? `${stats.verifiedPlantationActivities} live + ${transparency.demoCounts.plantationDrives} sample demo`
          : 'Global volunteer initiatives'
    }
  ];

  const pillars = [
    {
      title: 'Live Environmental Monitoring',
      desc: 'Access real-time air quality, PM2.5, PM10, weather, and country-level climate indicators with source attribution.',
      to: '/dashboard',
      icon: Activity
    },
    {
      title: 'Global Carbon Calculator',
      desc: 'Estimate daily, monthly, and annual emissions using regional electricity grid factors and metric or imperial units.',
      to: '/calculator',
      icon: Calculator
    },
    {
      title: 'Interactive World Green Map',
      desc: 'Discover parks, forests, recycling hubs, solar sites, and community-suggested green spaces anywhere on Earth.',
      to: '/map',
      icon: Compass
    },
    {
      title: 'Action Planner & Global Community',
      desc: 'Set personal sustainability goals, join weekly challenges, sign global pledges, and participate in plantation drives.',
      to: '/planner',
      icon: Users
    }
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#F8FAF5] via-[#DCFCE7]/50 to-[#BAE6FD]/45 py-12 sm:py-16 lg:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold tracking-wide text-[#14532D] shadow-xs ring-1 ring-emerald-200">
              <Sprout className="h-4 w-4 text-[#10B981]" />
              {t('hero.badge')}
            </span>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-[#14532D] sm:text-5xl lg:leading-[1.12]">
              {t('hero.heading')}
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-700 sm:text-lg">
              {t('hero.subtitle')}
            </p>

            <p className="mt-2 text-sm font-semibold text-emerald-800">{t('tagline')}</p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/calculator"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#14532D] px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-emerald-900"
              >
                <Calculator className="h-4 w-4 text-[#10B981]" />
                {t('hero.ctaCalculator')}
              </Link>

              <Link
                to="/map"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border-2 border-[#14532D] bg-white px-6 py-3 text-sm font-bold text-[#14532D] transition hover:bg-[#DCFCE7]"
              >
                <Compass className="h-4 w-4" />
                {t('hero.ctaMap')}
              </Link>

              <Link
                to="/community"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#10B981] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-600"
              >
                {t('hero.ctaJoin')}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <GlobalHeroIllustration />
        </div>
      </section>

      {/* Verified Global Statistics */}
      <section aria-labelledby="global-stats-heading" className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 id="global-stats-heading" className="text-2xl font-extrabold text-[#14532D]">
              Verified Global Platform Snapshot
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Live database counts combined with NASA Earth Observatory event tracking.
            </p>
          </div>
          {transparency?.containsDemoSeedData && (
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-900 ring-1 ring-amber-200">
              <Info className="h-4 w-4 shrink-0" />
              {t('stats.demoNotice')}
            </span>
          )}
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs transition hover:border-emerald-300"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#14532D]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <CheckCircle2 className="h-4 w-4 text-[#10B981]" aria-hidden="true" />
                </div>
                <p className="mt-4 text-3xl font-extrabold text-[#14532D]">
                  {loadingStats ? '...' : card.value}
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-800">{card.label}</p>
                <p className="mt-1 text-xs text-slate-500">{card.sub}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Core Platform Modules */}
      <section className="defer-section mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <h2 className="text-2xl font-extrabold text-[#14532D]">Built for Every City & Country</h2>
        <p className="mt-1 text-sm text-slate-600">
          Use the location bar above to switch between Global View, Country View, or any city worldwide.
        </p>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="group flex flex-col justify-between rounded-2xl border border-emerald-100 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-[#10B981] hover:shadow-md"
              >
                <div>
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#14532D] text-white">
                    <Icon className="h-5 w-5 text-[#10B981]" />
                  </span>
                  <h3 className="mt-4 text-lg font-bold text-[#14532D] group-hover:text-emerald-700">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-[#10B981]">
                  Open tool <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Live Global Environmental Updates Feed */}
      <section className="defer-section mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="rounded-3xl border border-sky-200 bg-gradient-to-br from-white to-[#BAE6FD]/25 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-sky-900">
                <Activity className="h-3.5 w-3.5" />
                Live Earth Observation (NASA EONET v3)
              </span>
              <h2 className="mt-2 text-xl font-extrabold text-[#14532D]">
                Recent Global Environmental Events
              </h2>
            </div>
            <Link
              to="/climate"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#14532D] hover:underline"
            >
              View all global updates <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {alerts.length === 0 ? (
            <p className="mt-4 text-sm text-slate-600">
              Live environmental alert feed is currently unavailable or loading. Visit Climate & Environment to retry.
            </p>
          ) : (
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {alerts.map((ev) => (
                <article key={ev.id} className="rounded-xl border border-sky-100 bg-white p-4 shadow-xs">
                  <span className="inline-block rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-[#14532D]">
                    {ev.category}
                  </span>
                  <h3 className="mt-2 line-clamp-2 text-sm font-bold text-slate-900">{ev.title}</h3>
                  <p className="mt-2 text-xs text-slate-500">
                    {ev.date ? formatDate(ev.date) : 'Recent'} • {ev.source}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

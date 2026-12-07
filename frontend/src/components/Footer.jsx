import { Link } from 'react-router-dom';
import { Globe, Leaf, ShieldCheck } from 'lucide-react';
import { useI18n } from '../context/I18nContext';

export default function Footer() {
  const { t } = useI18n();

  return (
    <footer className="mt-16 border-t border-emerald-200 bg-[#14532D] text-emerald-50">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#10B981] text-[#14532D]">
              <Leaf className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-white">{t('brand')}</h2>
              <p className="text-xs text-emerald-200">{t('tagline')}</p>
            </div>
          </div>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-emerald-100/90">
            A worldwide environmental awareness, carbon literacy, and sustainable urban planning initiative empowering communities in every country.
          </p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-emerald-900/70 px-3 py-2 text-xs text-emerald-100">
            <ShieldCheck className="h-4 w-4 text-[#10B981]" />
            <span>Transparent data sources • Zero fabricated environmental metrics</span>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold tracking-wide text-white uppercase">Platform</h3>
          <ul className="mt-3 space-y-2 text-sm text-emerald-100/90">
            <li><Link to="/dashboard" className="hover:text-white hover:underline">Global Dashboard</Link></li>
            <li><Link to="/calculator" className="hover:text-white hover:underline">Carbon Calculator</Link></li>
            <li><Link to="/planner" className="hover:text-white hover:underline">Green Planner</Link></li>
            <li><Link to="/map" className="hover:text-white hover:underline">World Green Map</Link></li>
            <li><Link to="/climate" className="hover:text-white hover:underline">Climate & Environment</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold tracking-wide text-white uppercase">Open Data & Trust</h3>
          <ul className="mt-3 space-y-2 text-sm text-emerald-100/90">
            <li>Open-Meteo Weather & Air Quality</li>
            <li>NASA EONET Earth Events</li>
            <li>World Bank Open Data</li>
            <li>OpenStreetMap & Overpass</li>
            <li><Link to="/about" className="font-semibold text-[#BAE6FD] hover:underline">Methodology & Contact</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-emerald-800/80">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-emerald-200 sm:flex-row sm:px-6">
          <p className="flex items-center gap-1.5">
            <Globe className="h-3.5 w-3.5" />
            <span>GreenCity – One Earth, One Future. Built for global sustainability.</span>
          </p>
          <p>Participation Green Scores are engagement points, distinct from audited carbon offsets.</p>
        </div>
      </div>
    </footer>
  );
}

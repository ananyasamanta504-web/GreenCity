import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Globe2, Leaf, Menu, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/I18nContext';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { t, language, setLanguage, supportedLanguages, unitSystem, setUnitSystem } = useI18n();

  const navItems = [
    { to: '/', label: t('nav.home') },
    { to: '/dashboard', label: t('nav.dashboard') },
    { to: '/calculator', label: t('nav.calculator') },
    { to: '/planner', label: t('nav.planner') },
    { to: '/map', label: t('nav.map') },
    { to: '/climate', label: t('nav.climate') },
    { to: '/community', label: t('nav.community') },
    { to: '/about', label: t('nav.about') }
  ];

  const linkClass = ({ isActive }) =>
    `whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium transition ${
      isActive
        ? 'bg-[#DCFCE7] text-[#14532D] font-semibold'
        : 'text-slate-700 hover:bg-emerald-50 hover:text-[#14532D]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-100 bg-white/95 backdrop-blur-md">
      <a href="#main-content" className="skip-link visually-hidden">
        {t('skipToContent')}
      </a>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 rounded-lg focus-visible:outline-emerald-500">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#14532D] text-white shadow-sm">
            <Leaf className="h-5 w-5 text-[#10B981]" />
          </span>
          <div className="leading-tight">
            <span className="block text-base font-extrabold tracking-tight text-[#14532D]">GreenCity</span>
            <span className="hidden text-[11px] font-medium text-slate-600 sm:block">One Earth, One Future</span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary" className="hidden items-center gap-0.5 xl:flex">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === '/'} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="hidden items-center gap-2 md:flex">
          {/* Language selector */}
          <label htmlFor="lang-select" className="visually-hidden">
            Language
          </label>
          <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-[#F8FAF5] px-2 py-1">
            <Globe2 className="h-4 w-4 text-[#14532D]" aria-hidden="true" />
            <select
              id="lang-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-transparent text-xs font-semibold text-slate-800 focus:outline-none"
            >
              {supportedLanguages.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.short}
                </option>
              ))}
            </select>
          </div>

          {/* Unit toggle */}
          <button
            type="button"
            onClick={() => setUnitSystem(unitSystem === 'metric' ? 'imperial' : 'metric')}
            className="rounded-lg border border-slate-200 bg-[#F8FAF5] px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-[#DCFCE7]"
            title="Switch measurement units"
          >
            {unitSystem === 'metric' ? 'km / kg' : 'mi / lb'}
          </button>

          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              {isAdmin && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1 rounded-lg bg-amber-100 px-3 py-2 text-xs font-bold text-amber-900 transition hover:bg-amber-200"
                >
                  <ShieldCheck className="h-4 w-4" />
                  {t('nav.admin')}
                </Link>
              )}
              <Link
                to="/planner"
                className="rounded-lg bg-[#DCFCE7] px-3 py-2 text-xs font-bold text-[#14532D] hover:bg-emerald-200"
              >
                {user.fullName.split(' ')[0]} ({user.greenScore || 0} pts)
              </Link>
              <button
                type="button"
                onClick={logout}
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                {t('nav.logout')}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <Link
                to="/login"
                className="rounded-lg px-3 py-2 text-sm font-semibold text-[#14532D] transition hover:bg-emerald-50"
              >
                {t('nav.login')}
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-[#14532D] px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-900"
              >
                {t('nav.register')}
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer"
          aria-label="Toggle navigation menu"
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-700 xl:hidden"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile / Tablet Drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile"
          className="border-t border-emerald-100 bg-white px-4 py-4 xl:hidden"
        >
          <ul className="grid gap-1 sm:grid-cols-2">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `block rounded-xl px-4 py-3 text-base font-medium ${
                      isActive ? 'bg-[#DCFCE7] font-semibold text-[#14532D]' : 'text-slate-800 hover:bg-slate-50'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-4">
            <select
              aria-label="Language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium"
            >
              {supportedLanguages.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setUnitSystem(unitSystem === 'metric' ? 'imperial' : 'metric')}
              className="rounded-lg border border-slate-300 bg-[#F8FAF5] px-3 py-2 text-sm font-medium"
            >
              {unitSystem === 'metric' ? t('common.metric') : t('common.imperial')}
            </button>

            {isAuthenticated ? (
              <>
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg bg-amber-100 px-3.5 py-2 text-sm font-bold text-amber-900"
                  >
                    {t('nav.admin')}
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                  }}
                  className="rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-700"
                >
                  {t('nav.logout')}
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg border border-[#14532D] px-4 py-2 text-sm font-semibold text-[#14532D]"
                >
                  {t('nav.login')}
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg bg-[#14532D] px-4 py-2 text-sm font-semibold text-white"
                >
                  {t('nav.register')}
                </Link>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}

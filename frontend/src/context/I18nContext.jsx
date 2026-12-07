import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import en from '../i18n/en.json';
import bn from '../i18n/bn.json';
import hi from '../i18n/hi.json';

const TRANSLATIONS = { en, bn, hi };
const LOCALE_TAGS = { en: 'en-US', bn: 'bn-BD', hi: 'hi-IN' };

const I18nContext = createContext(null);

function resolveKey(obj, path) {
  return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
}

export function I18nProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    try {
      const saved = localStorage.getItem('greencity_lang');
      return saved && TRANSLATIONS[saved] ? saved : 'en';
    } catch {
      return 'en';
    }
  });

  const [unitSystem, setUnitSystemState] = useState(() => {
    try {
      const saved = localStorage.getItem('greencity_units');
      return saved === 'imperial' ? 'imperial' : 'metric';
    } catch {
      return 'metric';
    }
  });

  const [timezone, setTimezone] = useState(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    } catch {
      return 'UTC';
    }
  });

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem('greencity_lang', language);
    } catch {
      // ignore
    }
  }, [language]);

  const setLanguage = (lang) => {
    if (TRANSLATIONS[lang]) setLanguageState(lang);
  };

  const setUnitSystem = (system) => {
    const valid = system === 'imperial' ? 'imperial' : 'metric';
    setUnitSystemState(valid);
    try {
      localStorage.setItem('greencity_units', valid);
    } catch {
      // ignore
    }
  };

  const value = useMemo(() => {
    const dict = TRANSLATIONS[language] || en;
    const locale = LOCALE_TAGS[language] || 'en-US';

    const t = (key, fallback) => {
      const val = resolveKey(dict, key) ?? resolveKey(en, key);
      return val !== undefined ? val : fallback || key;
    };

    const formatNumber = (num, options = {}) => {
      if (num === null || num === undefined || Number.isNaN(Number(num))) return '—';
      return new Intl.NumberFormat(locale, options).format(Number(num));
    };

    const formatDate = (dateInput, opts = {}) => {
      if (!dateInput) return '—';
      const date = new Date(dateInput);
      if (Number.isNaN(date.getTime())) return '—';
      return new Intl.DateTimeFormat(locale, {
        dateStyle: 'medium',
        timeZone: timezone,
        ...opts
      }).format(date);
    };

    const formatDateTime = (dateInput) => {
      if (!dateInput) return '—';
      const date = new Date(dateInput);
      if (Number.isNaN(date.getTime())) return '—';
      return new Intl.DateTimeFormat(locale, {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone: timezone
      }).format(date);
    };

    return {
      language,
      setLanguage,
      supportedLanguages: [
        { code: 'en', label: 'English', short: 'EN' },
        { code: 'bn', label: 'বাংলা', short: 'বাংলা' },
        { code: 'hi', label: 'हिन्दी', short: 'हिन्दी' }
      ],
      unitSystem,
      setUnitSystem,
      timezone,
      setTimezone,
      t,
      formatNumber,
      formatDate,
      formatDateTime
    };
  }, [language, unitSystem, timezone]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  return ctx;
}

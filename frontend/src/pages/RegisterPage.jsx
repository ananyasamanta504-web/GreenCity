import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLocationContext } from '../context/LocationContext';
import { useI18n } from '../context/I18nContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const { countries } = useLocationContext();
  const { language, unitSystem, timezone } = useI18n();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = 'Register | GreenCity';
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const matched = countries.find((c) => c.name.toLowerCase() === country.trim().toLowerCase());
      await register({
        fullName,
        email,
        password,
        country: country.trim(),
        countryCode: matched?.code || '',
        city: city.trim(),
        language,
        unitSystem,
        timezone
      });
      navigate('/planner', { replace: true });
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-10 sm:px-6">
      <div className="rounded-3xl border border-emerald-100 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-extrabold text-[#14532D]">Join the Global GreenCity Movement</h1>
        <p className="mt-1 text-sm text-slate-600">
          Open to residents and environmental advocates from every country and city worldwide.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="reg-name" className="block text-xs font-semibold text-slate-700">
              Full Name <span aria-hidden="true">*</span>
            </label>
            <input
              id="reg-name"
              name="fullName"
              type="text"
              required
              minLength={2}
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 h-12 w-full rounded-xl border border-slate-300 px-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-xs font-semibold text-slate-700">
              Email Address <span aria-hidden="true">*</span>
            </label>
            <input
              id="reg-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              autocorrect="off"
              autocapitalize="none"
              spellCheck={false}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 h-12 w-full rounded-xl border border-slate-300 px-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-xs font-semibold text-slate-700">
              Password (minimum 8 characters) <span aria-hidden="true">*</span>
            </label>
            <div className="relative mt-1">
              <input
                id="reg-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-12 w-full rounded-xl border border-slate-300 pr-11 pl-3 text-sm"
              />
              <button
                type="button"
                aria-pressed={showPassword}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded-lg p-2 text-slate-500 hover:text-slate-800"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-country" className="block text-xs font-semibold text-slate-700">
                Country <span aria-hidden="true">*</span>
              </label>
              <input
                id="reg-country"
                name="country"
                type="text"
                required
                list="reg-countries-list"
                autoComplete="country-name"
                placeholder="Select or type country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="mt-1 h-12 w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
              <datalist id="reg-countries-list">
                {countries.map((c) => (
                  <option key={c.code} value={c.name} />
                ))}
              </datalist>
            </div>
            <div>
              <label htmlFor="reg-city" className="block text-xs font-semibold text-slate-700">
                City <span aria-hidden="true">*</span>
              </label>
              <input
                id="reg-city"
                name="city"
                type="text"
                required
                autoComplete="address-level2"
                placeholder="Your city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1 h-12 w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#14532D] px-5 py-3 text-sm font-bold text-white hover:bg-emerald-900 disabled:opacity-60"
          >
            <UserPlus className="h-4 w-4 text-[#10B981]" />
            {submitting ? 'Creating Account...' : 'Create Global Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already registered?{' '}
          <Link to="/login" className="font-bold text-[#14532D] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

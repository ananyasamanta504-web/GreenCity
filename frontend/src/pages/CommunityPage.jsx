import { useEffect, useState } from 'react';
import { Award, Flag, HeartHandshake, Send, Trees, Users } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useLocationContext } from '../context/LocationContext';
import { useI18n } from '../context/I18nContext';
import { apiRequest } from '../services/api';
import ModalDialog from '../components/ModalDialog';

const PLEDGE_CATEGORIES = [
  { value: 'reduce_plastic', label: 'Reduce plastic' },
  { value: 'save_electricity', label: 'Save electricity' },
  { value: 'save_water', label: 'Save water' },
  { value: 'protect_forests', label: 'Protect forests' },
  { value: 'reduce_carbon', label: 'Reduce carbon emissions' },
  { value: 'sustainable_transport', label: 'Use sustainable transportation' },
  { value: 'protect_biodiversity', label: 'Protect biodiversity' },
  { value: 'promote_recycling', label: 'Promote recycling' }
];

export default function CommunityPage() {
  const { user, isAuthenticated, refreshUser } = useAuth();
  const { countries, selectedCountry } = useLocationContext();
  const { formatDate } = useI18n();

  const [pledgesData, setPledgesData] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [leaderPeriod, setLeaderPeriod] = useState('all');
  const [leaderCountry, setLeaderCountry] = useState('');
  const [drives, setDrives] = useState([]);

  // Form
  const [category, setCategory] = useState('reduce_plastic');
  const [statement, setStatement] = useState('');
  const [country, setCountry] = useState(user?.country || selectedCountry?.name || '');
  const [city, setCity] = useState(user?.city || '');
  const [displayName, setDisplayName] = useState('');
  const [notice, setNotice] = useState('');

  const [reportTarget, setReportTarget] = useState(null);
  const [reportReason, setReportReason] = useState('');

  const loadCommunity = async () => {
    try {
      const [pRes, dRes] = await Promise.all([
        apiRequest('/community/pledges'),
        apiRequest('/community/drives')
      ]);
      setPledgesData(pRes);
      setDrives(dRes.drives || []);
    } catch {
      // ignore
    }
  };

  const loadLeaderboard = async () => {
    try {
      const params = new URLSearchParams({ period: leaderPeriod });
      if (leaderCountry) params.set('country', leaderCountry);
      const lRes = await apiRequest(`/community/leaderboard?${params.toString()}`);
      setLeaderboard(lRes.entries || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    document.title = 'Global Environmental Community | GreenCity';
    loadCommunity();
  }, []);

  useEffect(() => {
    loadLeaderboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leaderPeriod, leaderCountry]);

  useEffect(() => {
    if (user?.country) setCountry(user.country);
    else if (selectedCountry?.name) setCountry(selectedCountry.name);
    if (user?.city) setCity(user.city);
  }, [user, selectedCountry]);

  const handleCreatePledge = async (e) => {
    e.preventDefault();
    setNotice('');
    try {
      const countryObj = countries.find((c) => c.name.toLowerCase() === country.trim().toLowerCase());
      const res = await apiRequest('/community/pledges', {
        method: 'POST',
        body: JSON.stringify({
          category,
          statement,
          country: country.trim() || 'Global',
          countryCode: countryObj?.code || '',
          city: city.trim(),
          displayName: displayName.trim() || undefined
        })
      });
      setStatement('');
      if (res.pointsResult?.awarded) {
        setNotice(`Pledge published! +${res.pointsResult.pointsAdded} participation Green Score points earned.`);
        refreshUser();
      } else {
        setNotice('Thank you! Your environmental pledge has been added to the global community wall.');
      }
      loadCommunity();
      loadLeaderboard();
    } catch (err) {
      setNotice(err.message);
    }
  };

  const handleJoinDrive = async (driveId) => {
    setNotice('');
    try {
      const res = await apiRequest(`/community/drives/${driveId}/join`, { method: 'POST' });
      if (res.pointsResult?.awarded) {
        setNotice(`Joined plantation drive! +${res.pointsResult.pointsAdded} participation points earned.`);
        refreshUser();
      } else {
        setNotice('You are registered for this plantation drive.');
      }
      loadCommunity();
    } catch (err) {
      setNotice(err.message);
    }
  };

  const handleReport = async (e) => {
    e.preventDefault();
    if (!reportTarget) return;
    try {
      await apiRequest('/community/reports', {
        method: 'POST',
        body: JSON.stringify({
          targetType: 'pledge',
          targetId: reportTarget._id,
          reason: reportReason
        })
      });
      setReportTarget(null);
      setReportReason('');
      setNotice('Pledge reported for administrator moderation.');
    } catch (err) {
      setNotice(err.message || 'Unable to submit report.');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-extrabold text-[#14532D]">Global Environmental Community</h1>
      <p className="mt-1 text-sm text-slate-600">
        Take an environmental pledge, join worldwide plantation drives, and explore participation leaderboards.
      </p>

      {notice && (
        <div role="status" className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-[#14532D]">
          {notice}
        </div>
      )}

      {/* Pledge Form + Country Breakdown */}
      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        <form onSubmit={handleCreatePledge} className="space-y-4 rounded-2xl border border-emerald-100 bg-white p-6 shadow-xs lg:col-span-5">
          <div className="flex items-center gap-2">
            <HeartHandshake className="h-5 w-5 text-[#10B981]" />
            <h2 className="text-lg font-bold text-[#14532D]">Sign a Global Green Pledge</h2>
          </div>

          {!isAuthenticated && (
            <div>
              <label htmlFor="pledge-name" className="block text-xs font-semibold text-slate-700">
                First Name / Initials (Privacy-safe public display)
              </label>
              <input
                id="pledge-name"
                type="text"
                placeholder="e.g., Elena R."
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>
          )}

          <div>
            <label htmlFor="pledge-cat" className="block text-xs font-semibold text-slate-700">
              Pledge Focus
            </label>
            <select
              id="pledge-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
            >
              {PLEDGE_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="pledge-country" className="block text-xs font-semibold text-slate-700">
                Country
              </label>
              <input
                id="pledge-country"
                type="text"
                required
                list="community-countries"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
              <datalist id="community-countries">
                {countries.map((c) => (
                  <option key={c.code} value={c.name} />
                ))}
              </datalist>
            </div>
            <div>
              <label htmlFor="pledge-city" className="block text-xs font-semibold text-slate-700">
                City (Optional)
              </label>
              <input
                id="pledge-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="pledge-stmt" className="block text-xs font-semibold text-slate-700">
              Your Commitment (8–280 characters)
            </label>
            <textarea
              id="pledge-stmt"
              required
              minLength={8}
              maxLength={280}
              rows={3}
              placeholder="I pledge to..."
              value={statement}
              onChange={(e) => setStatement(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-sm"
            />
          </div>

          <button
            type="submit"
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#14532D] px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-900"
          >
            <Send className="h-4 w-4 text-[#10B981]" />
            Publish Pledge {isAuthenticated ? '(+15 pts)' : ''}
          </button>
        </form>

        {/* Country Participation Chart & Stats */}
        <section className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-xs lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-[#14532D]">Country-Wise Pledge Participation</h2>
              <p className="text-xs text-slate-500">
                Total active pledges: <strong>{pledgesData?.totalPledges ?? '—'}</strong>
                {pledgesData?.demoPledges > 0 &&
                  ` (${pledgesData.verifiedUserPledges} live + ${pledgesData.demoPledges} sample demo)`}
              </p>
            </div>
          </div>

          {pledgesData?.countryStats?.length > 0 ? (
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pledgesData.countryStats}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="country" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" name="Pledges" fill="#10B981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="mt-8 text-center text-sm text-slate-500">No pledges submitted yet. Be the first!</p>
          )}
        </section>
      </div>

      {/* Recent Pledges Wall */}
      <section className="mt-8 rounded-2xl border border-emerald-100 bg-white p-6 shadow-xs">
        <h2 className="text-lg font-bold text-[#14532D]">Recent Global Pledges</h2>
        <p className="text-xs text-slate-500">User privacy protected: emails are never displayed publicly.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(pledgesData?.recentPledges || []).map((p) => (
            <article key={p._id} className="flex flex-col justify-between rounded-xl border border-slate-200 bg-[#F8FAF5] p-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded bg-[#DCFCE7] px-2 py-0.5 text-[11px] font-bold text-[#14532D]">
                    {p.category.replace(/_/g, ' ')}
                  </span>
                  {p.isDemo && (
                    <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                      Sample Demo
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm text-slate-800">"{p.statement}"</p>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-slate-200/70 pt-2 text-xs text-slate-500">
                <span>
                  <strong>{p.publicDisplayName}</strong> • {[p.city, p.country].filter(Boolean).join(', ')}
                </span>
                <button
                  type="button"
                  onClick={() => setReportTarget(p)}
                  aria-label="Report pledge"
                  className="text-slate-400 hover:text-red-700"
                >
                  <Flag className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Plantation Drives & Leaderboards */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Plantation Drives */}
        <section className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-xs lg:col-span-6">
          <div className="flex items-center gap-2">
            <Trees className="h-5 w-5 text-[#14532D]" />
            <h2 className="text-lg font-bold text-[#14532D]">Global Plantation Drives</h2>
          </div>
          <div className="mt-4 space-y-3">
            {drives.length === 0 ? (
              <p className="text-sm text-slate-500">No upcoming plantation drives listed.</p>
            ) : (
              drives.map((d) => (
                <article key={d._id} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-slate-900">{d.title}</h3>
                      <p className="text-xs text-slate-600">
                        {d.city}, {d.country} • {formatDate(d.eventDate)}
                      </p>
                    </div>
                    {d.isDemo && (
                      <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                        Sample Demo
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-xs text-slate-700">{d.description}</p>
                  <div className="mt-3 flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#14532D]">
                      <Users className="mr-1 inline h-3.5 w-3.5" />
                      {d.participantsCount} volunteers • Target {d.targetTrees} trees
                    </span>
                    {isAuthenticated && (
                      <button
                        type="button"
                        disabled={d.joined}
                        onClick={() => handleJoinDrive(d._id)}
                        className="rounded-lg bg-[#14532D] px-3 py-1.5 font-bold text-white disabled:bg-emerald-100 disabled:text-emerald-900"
                      >
                        {d.joined ? 'Joined' : 'Join Drive (+20 pts)'}
                      </button>
                    )}
                  </div>
                </article>
              ))
            )}
          </div>
        </section>

        {/* Global / Country Leaderboard */}
        <section className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-xs lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-amber-500" />
              <h2 className="text-lg font-bold text-[#14532D]">Participation Green Score Leaderboard</h2>
            </div>
            <div className="flex items-center gap-2">
              <select
                aria-label="Leaderboard timeframe"
                value={leaderPeriod}
                onChange={(e) => setLeaderPeriod(e.target.value)}
                className="h-9 rounded-lg border border-slate-300 bg-white px-2 text-xs font-semibold"
              >
                <option value="all">All Time</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
              <select
                aria-label="Filter leaderboard by country"
                value={leaderCountry}
                onChange={(e) => setLeaderCountry(e.target.value)}
                className="h-9 rounded-lg border border-slate-300 bg-white px-2 text-xs font-semibold"
              >
                <option value="">Global</option>
                {countries.map((c) => (
                  <option key={c.code} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <p className="mt-1 text-[11px] text-slate-500">
            Participation points reflect platform engagement (goals, challenges, pledges, verified contributions).
          </p>

          {leaderboard.length === 0 ? (
            <p className="mt-6 text-center text-sm text-slate-500">No ranked participants for this filter yet.</p>
          ) : (
            <table className="mt-4 w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                  <th scope="col" className="py-2">Rank</th>
                  <th scope="col" className="py-2">Participant</th>
                  <th scope="col" className="py-2">Location</th>
                  <th scope="col" className="py-2 text-right">Points</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((row) => (
                  <tr key={`${row.rank}-${row.displayName}`} className="border-b border-slate-100">
                    <td className="py-2.5 font-bold text-[#14532D]">#{row.rank}</td>
                    <td className="py-2.5 font-medium">{row.displayName}</td>
                    <td className="py-2.5 text-xs text-slate-600">{[row.city, row.country].filter(Boolean).join(', ')}</td>
                    <td className="py-2.5 text-right font-extrabold text-[#10B981]">{row.score}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>

      <ModalDialog open={Boolean(reportTarget)} onClose={() => setReportTarget(null)} title="Report Community Pledge">
        <form onSubmit={handleReport} className="space-y-3 text-sm">
          <textarea
            required
            minLength={5}
            rows={3}
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            placeholder="Describe why this pledge violates community guidelines..."
            className="w-full rounded-xl border border-slate-300 p-3"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setReportTarget(null)} className="rounded-xl border px-4 py-2 text-xs font-bold">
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

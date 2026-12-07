import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, CheckCircle2, Plus, Target, Trash2, Trophy } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/I18nContext';
import { apiRequest } from '../services/api';

const GOAL_CATEGORIES = [
  { value: 'plant_trees', label: 'Plant native trees' },
  { value: 'save_electricity', label: 'Save electricity' },
  { value: 'reduce_plastic', label: 'Reduce plastic' },
  { value: 'public_transport', label: 'Use public transport' },
  { value: 'save_water', label: 'Save water' },
  { value: 'recycle_waste', label: 'Recycle waste' },
  { value: 'protect_biodiversity', label: 'Protect biodiversity' },
  { value: 'reduce_consumption', label: 'Reduce unnecessary consumption' }
];

export default function GreenPlannerPage() {
  const { isAuthenticated, refreshUser } = useAuth();
  const { formatDate } = useI18n();

  const [goals, setGoals] = useState([]);
  const [challenges, setChallenges] = useState([]);
  const [achievementsData, setAchievementsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState('');

  // New goal form
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('reduce_plastic');
  const [targetValue, setTargetValue] = useState(5);
  const [unit, setUnit] = useState('days');
  const [frequency, setFrequency] = useState('weekly');

  const loadPlannerData = async () => {
    setLoading(true);
    try {
      const challengesRes = await apiRequest('/planner/challenges');
      setChallenges(challengesRes.challenges || []);

      if (isAuthenticated) {
        const [goalsRes, achRes] = await Promise.all([
          apiRequest('/planner/goals'),
          apiRequest('/planner/achievements')
        ]);
        setGoals(goalsRes.goals || []);
        setAchievementsData(achRes);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = 'Global Green Planner | GreenCity';
    loadPlannerData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  const handleCreateGoal = async (e) => {
    e.preventDefault();
    setStatusMsg('');
    try {
      await apiRequest('/planner/goals', {
        method: 'POST',
        body: JSON.stringify({
          title,
          category,
          targetValue: Number(targetValue),
          unit,
          frequency
        })
      });
      setTitle('');
      setStatusMsg('New sustainability goal added to your planner.');
      loadPlannerData();
    } catch (err) {
      setStatusMsg(err.message);
    }
  };

  const handleIncrementGoal = async (id, markComplete = false) => {
    setStatusMsg('');
    try {
      const res = await apiRequest(`/planner/goals/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(markComplete ? { markComplete: true } : { incrementBy: 1 })
      });
      if (res.pointsResult?.awarded) {
        setStatusMsg(`Goal completed! +${res.pointsResult.pointsAdded} participation Green Score points earned.`);
        refreshUser();
      }
      loadPlannerData();
    } catch (err) {
      setStatusMsg(err.message);
    }
  };

  const handleDeleteGoal = async (id) => {
    try {
      await apiRequest(`/planner/goals/${id}`, { method: 'DELETE' });
      setGoals((prev) => prev.filter((g) => g._id !== id));
    } catch (err) {
      setStatusMsg(err.message);
    }
  };

  const handleChallengeAction = async (id, action) => {
    setStatusMsg('');
    try {
      const res = await apiRequest(`/planner/challenges/${id}/${action}`, { method: 'POST', body: JSON.stringify({}) });
      if (res.pointsResult?.awarded) {
        setStatusMsg(`Challenge completed! +${res.pointsResult.pointsAdded} participation points earned.`);
        refreshUser();
      } else {
        setStatusMsg('Joined weekly challenge! Mark complete once finished.');
      }
      loadPlannerData();
    } catch (err) {
      setStatusMsg(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-[#14532D]">Global Green Action Planner</h1>
          <p className="mt-1 text-sm text-slate-600">
            Set measurable eco-goals, complete weekly global challenges, and earn participation badges.
          </p>
        </div>

        {isAuthenticated && achievementsData && (
          <div className="rounded-2xl border border-emerald-200 bg-[#DCFCE7] px-5 py-3 text-right">
            <span className="text-xs font-bold text-[#14532D] uppercase">Participation Green Score</span>
            <p className="text-2xl font-extrabold text-[#14532D]">{achievementsData.greenScore} pts</p>
          </div>
        )}
      </div>

      {statusMsg && (
        <div role="status" className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-[#14532D]">
          {statusMsg}
        </div>
      )}

      {!isAuthenticated ? (
        <div className="mt-6 rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-xs">
          <Target className="mx-auto h-10 w-10 text-[#10B981]" />
          <h2 className="mt-3 text-xl font-bold text-[#14532D]">Sign in to Save Personal Goals & Earn Badges</h2>
          <p className="mt-2 text-sm text-slate-600">
            Create your free global account to track daily habits, complete weekly challenges, and climb the Green Score leaderboard.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link to="/login" className="rounded-xl border border-[#14532D] px-5 py-2.5 text-sm font-bold text-[#14532D]">
              Login
            </Link>
            <Link to="/register" className="rounded-xl bg-[#14532D] px-5 py-2.5 text-sm font-bold text-white">
              Create Global Account
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          {/* Create Goal + Active Goals */}
          <div className="space-y-6 lg:col-span-7">
            <form onSubmit={handleCreateGoal} className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-xs">
              <h2 className="text-lg font-bold text-[#14532D]">Create a Personal Green Goal</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="goal-title" className="block text-xs font-semibold text-slate-700">
                    Goal Title
                  </label>
                  <input
                    id="goal-title"
                    type="text"
                    required
                    minLength={3}
                    placeholder="e.g., Commute by bicycle or train 4 times"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="goal-cat" className="block text-xs font-semibold text-slate-700">
                    Category
                  </label>
                  <select
                    id="goal-cat"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="mt-1 h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                  >
                    {GOAL_CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="goal-target" className="block text-xs font-semibold text-slate-700">
                      Target
                    </label>
                    <input
                      id="goal-target"
                      type="number"
                      min={1}
                      max={10000}
                      required
                      value={targetValue}
                      onChange={(e) => setTargetValue(e.target.value)}
                      className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="goal-unit" className="block text-xs font-semibold text-slate-700">
                      Unit
                    </label>
                    <input
                      id="goal-unit"
                      type="text"
                      value={unit}
                      onChange={(e) => setUnit(e.target.value)}
                      className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
                    />
                  </div>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between gap-3">
                <select
                  aria-label="Goal frequency"
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value)}
                  className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold"
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="one_time">One-Time</option>
                </select>
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#14532D] px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-900"
                >
                  <Plus className="h-4 w-4" />
                  Add Goal
                </button>
              </div>
            </form>

            {/* Goals List */}
            <section className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-xs">
              <h2 className="text-lg font-bold text-[#14532D]">Your Action Tracker</h2>
              {loading ? (
                <p className="mt-4 text-sm text-slate-500">Loading goals...</p>
              ) : goals.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">No goals yet. Add your first eco-action above!</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {goals.map((g) => {
                    const pct = Math.min(100, Math.round((g.currentValue / g.targetValue) * 100));
                    return (
                      <li key={g._id} className="rounded-xl border border-slate-200 p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <span className="inline-block rounded bg-[#DCFCE7] px-2 py-0.5 text-[11px] font-bold text-[#14532D]">
                              {g.category.replace(/_/g, ' ')} • {g.frequency}
                            </span>
                            <h3 className="mt-1 font-bold text-slate-900">{g.title}</h3>
                            <p className="text-xs text-slate-600">
                              Progress: {g.currentValue} / {g.targetValue} {g.unit} ({pct}%)
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteGoal(g._id)}
                            aria-label={`Delete goal ${g.title}`}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                          <div className="h-full rounded-full bg-[#10B981] transition-all" style={{ width: `${pct}%` }} />
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          {g.status === 'completed' ? (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                              <CheckCircle2 className="h-4 w-4" />
                              Completed (+{g.pointsAwarded} pts)
                            </span>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => handleIncrementGoal(g._id, false)}
                                className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-[#14532D] hover:bg-emerald-100"
                              >
                                +1 Progress
                              </button>
                              <button
                                type="button"
                                onClick={() => handleIncrementGoal(g._id, true)}
                                className="rounded-lg bg-[#14532D] px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-900"
                              >
                                Mark Complete (+25 pts)
                              </button>
                            </>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>

          {/* Achievements & Weekly Challenges */}
          <div className="space-y-6 lg:col-span-5">
            <section className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-xs">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-[#10B981]" />
                <h2 className="text-lg font-bold text-[#14532D]">Achievement Badges</h2>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {achievementsData?.scoreDisclaimer}
              </p>
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {(achievementsData?.achievements || []).map((ach) => (
                  <div
                    key={ach.slug}
                    className={`rounded-xl border p-3 text-xs ${
                      ach.unlocked ? 'border-emerald-300 bg-[#DCFCE7]/60' : 'border-slate-200 bg-slate-50 opacity-70'
                    }`}
                  >
                    <p className="font-bold text-[#14532D]">{ach.title}</p>
                    <p className="mt-0.5 text-slate-600">{ach.description}</p>
                    <p className="mt-1 font-semibold text-emerald-800">
                      {ach.unlocked ? `Unlocked ${formatDate(ach.unlockedAt)}` : 'Locked'}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* Weekly Challenges (Visible to all, actionable when logged in) */}
      <section className="mt-8 rounded-2xl border border-emerald-100 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-amber-500" />
          <h2 className="text-lg font-bold text-[#14532D]">Global Weekly Challenges</h2>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {challenges.map((ch) => (
            <article key={ch._id} className="flex flex-col justify-between rounded-xl border border-emerald-100 bg-[#F8FAF5] p-4">
              <div>
                <span className="inline-block rounded bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-[#14532D]">
                  +{ch.pointsReward} Participation Pts
                </span>
                <h3 className="mt-2 font-bold text-slate-900">{ch.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{ch.description}</p>
                <p className="mt-2 text-[11px] text-slate-500">
                  {ch.participantsCount} participants • Ends {formatDate(ch.endDate)}
                </p>
              </div>
              {isAuthenticated && (
                <div className="mt-4 flex gap-2">
                  {ch.completed ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" /> Completed
                    </span>
                  ) : ch.joined ? (
                    <button
                      type="button"
                      onClick={() => handleChallengeAction(ch._id, 'complete')}
                      className="rounded-lg bg-[#10B981] px-3 py-2 text-xs font-bold text-white hover:bg-emerald-600"
                    >
                      Complete Challenge
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleChallengeAction(ch._id, 'join')}
                      className="rounded-lg bg-[#14532D] px-3 py-2 text-xs font-bold text-white hover:bg-emerald-900"
                    >
                      Join Challenge
                    </button>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

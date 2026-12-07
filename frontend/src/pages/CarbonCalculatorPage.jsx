import { useEffect, useState } from 'react';
import { Calculator, HelpCircle, History, Leaf, Save, Trash2 } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useLocationContext } from '../context/LocationContext';
import { useI18n } from '../context/I18nContext';
import { apiRequest } from '../services/api';
import ModalDialog from '../components/ModalDialog';

const PIE_COLORS = ['#14532D', '#0284C7', '#10B981', '#F59E0B'];

export default function CarbonCalculatorPage() {
  const { isAuthenticated } = useAuth();
  const { countries, selectedCountry, selectedCity } = useLocationContext();
  const { unitSystem, setUnitSystem, formatNumber, formatDate } = useI18n();

  const [countryCode, setCountryCode] = useState(selectedCountry?.code || 'GLOBAL');
  const [factorsCatalog, setFactorsCatalog] = useState(null);
  const [customGridFactor, setCustomGridFactor] = useState('');

  // Inputs
  const [carDistancePerWeek, setCarDistancePerWeek] = useState(40);
  const [carFuelType, setCarFuelType] = useState('petrol');
  const [motorcycleDistancePerWeek, setMotorcycleDistancePerWeek] = useState(0);
  const [busDistancePerWeek, setBusDistancePerWeek] = useState(20);
  const [trainDistancePerWeek, setTrainDistancePerWeek] = useState(10);
  const [metroDistancePerWeek, setMetroDistancePerWeek] = useState(15);
  const [airTravelDistancePerYear, setAirTravelDistancePerYear] = useState(800);
  const [walkingDistancePerWeek, setWalkingDistancePerWeek] = useState(12);
  const [cyclingDistancePerWeek, setCyclingDistancePerWeek] = useState(8);

  const [monthlyKwh, setMonthlyKwh] = useState(220);
  const [diet, setDiet] = useState('moderate_meat');
  const [consumptionHabit, setConsumptionHabit] = useState('average');
  const [weeklyWaste, setWeeklyWaste] = useState(7);
  const [managementMethod, setManagementMethod] = useState('mixed_recycling');

  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [calculating, setCalculating] = useState(false);
  const [saveNotice, setSaveNotice] = useState('');
  const [error, setError] = useState('');
  const [assumptionsOpen, setAssumptionsOpen] = useState(false);

  const distUnit = unitSystem === 'imperial' ? 'mi' : 'km';
  const massUnit = unitSystem === 'imperial' ? 'lb' : 'kg';

  useEffect(() => {
    document.title = 'Global Carbon Footprint Calculator | GreenCity';
    apiRequest('/carbon/factors')
      .then(setFactorsCatalog)
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (selectedCountry?.code) {
      setCountryCode(selectedCountry.code);
    }
  }, [selectedCountry?.code]);

  const loadHistory = async () => {
    if (!isAuthenticated) return;
    try {
      const data = await apiRequest('/carbon/history');
      setHistory(data.history || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  const activeCountryFactor =
    factorsCatalog?.countryGridFactorsKgPerKwh?.[countryCode] ||
    factorsCatalog?.countryGridFactorsKgPerKwh?.GLOBAL || {
      factor: 0.475,
      country: 'Global Average',
      source: 'Global Reference'
    };

  const runCalculation = async (saveToHistory = false) => {
    setCalculating(true);
    setError('');
    setSaveNotice('');
    try {
      const countryObj = countries.find((c) => c.code === countryCode);
      const payload = {
        unitSystem,
        saveToHistory,
        location: {
          country: countryObj?.name || 'Global',
          countryCode: countryCode === 'GLOBAL' ? '' : countryCode,
          city: selectedCity?.city || ''
        },
        transport: {
          carDistancePerWeek: Number(carDistancePerWeek) || 0,
          carFuelType,
          motorcycleDistancePerWeek: Number(motorcycleDistancePerWeek) || 0,
          busDistancePerWeek: Number(busDistancePerWeek) || 0,
          trainDistancePerWeek: Number(trainDistancePerWeek) || 0,
          metroDistancePerWeek: Number(metroDistancePerWeek) || 0,
          airTravelDistancePerYear: Number(airTravelDistancePerYear) || 0,
          walkingDistancePerWeek: Number(walkingDistancePerWeek) || 0,
          cyclingDistancePerWeek: Number(cyclingDistancePerWeek) || 0
        },
        electricity: {
          monthlyKwh: Number(monthlyKwh) || 0,
          customGridFactor: customGridFactor !== '' ? Number(customGridFactor) : undefined
        },
        lifestyle: { diet, consumptionHabit },
        waste: { weeklyWaste: Number(weeklyWaste) || 0, managementMethod }
      };

      const data = await apiRequest('/carbon/calculate', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      setResult(data);
      if (saveToHistory && data.savedId) {
        setSaveNotice('Calculation saved to your personal GreenCity history.');
        loadHistory();
      }
    } catch (err) {
      setError(err.message || 'Calculation failed.');
    } finally {
      setCalculating(false);
    }
  };

  const handleDeleteHistory = async (id) => {
    try {
      await apiRequest(`/carbon/history/${id}`, { method: 'DELETE' });
      setHistory((prev) => prev.filter((item) => item._id !== id));
    } catch {
      // ignore
    }
  };

  const pieData = result
    ? [
        { name: 'Transportation', value: result.results.breakdownAnnualKg.transportation },
        { name: 'Electricity', value: result.results.breakdownAnnualKg.electricity },
        { name: 'Lifestyle', value: result.results.breakdownAnnualKg.lifestyle },
        { name: 'Waste', value: result.results.breakdownAnnualKg.waste }
      ]
    : [];

  const comparisonData = result
    ? [
        { name: 'Your Estimate', tonnes: Number((result.results.annualKgCo2e / 1000).toFixed(2)) },
        { name: 'Global Per-Capita Avg', tonnes: 4.7 },
        { name: '2050 Sustainable Target', tonnes: 2.0 }
      ]
    : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-[#14532D]">Global Carbon Footprint Calculator</h1>
          <p className="mt-1 text-sm text-slate-600">
            Estimate your daily, monthly, and annual CO2e emissions with regional electricity grid factors.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setUnitSystem(unitSystem === 'metric' ? 'imperial' : 'metric')}
            className="rounded-xl border border-emerald-300 bg-white px-4 py-2.5 text-xs font-bold text-[#14532D] hover:bg-[#DCFCE7]"
          >
            Units: {unitSystem === 'metric' ? 'Metric (km, kg)' : 'Imperial (mi, lb)'}
          </button>
          <button
            type="button"
            onClick={() => setAssumptionsOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <HelpCircle className="h-4 w-4 text-[#10B981]" />
            Assumptions & Factors
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runCalculation(false);
          }}
          className="space-y-6 rounded-2xl border border-emerald-100 bg-white p-6 shadow-xs lg:col-span-7"
        >
          {/* Region & Grid */}
          <fieldset className="space-y-3 rounded-xl bg-[#F8FAF5] p-4">
            <legend className="px-1 text-sm font-bold text-[#14532D]">1. Regional Electricity Factor</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="calc-country" className="block text-xs font-semibold text-slate-700">
                  Country / Grid Region
                </label>
                <select
                  id="calc-country"
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="mt-1 h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                >
                  <option value="GLOBAL">Global Average (0.475 kg CO2e/kWh)</option>
                  {countries.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.name} ({c.gridFactorKgPerKwh} kg/kWh)
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="calc-custom-grid" className="block text-xs font-semibold text-slate-700">
                  Optional Custom Grid Factor (kg CO2e/kWh)
                </label>
                <input
                  id="calc-custom-grid"
                  type="number"
                  step="0.001"
                  min="0"
                  placeholder={`Default: ${activeCountryFactor.factor}`}
                  value={customGridFactor}
                  onChange={(e) => setCustomGridFactor(e.target.value)}
                  className="mt-1 h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                />
              </div>
            </div>
            <p className="text-[11px] text-slate-600">Reference: {activeCountryFactor.source}</p>
          </fieldset>

          {/* Transportation */}
          <fieldset className="space-y-3">
            <legend className="text-sm font-bold text-[#14532D]">2. Transportation ({distUnit})</legend>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="car-dist" className="block text-xs font-semibold text-slate-700">
                  Car ({distUnit}/week)
                </label>
                <input
                  id="car-dist"
                  type="number"
                  min="0"
                  value={carDistancePerWeek}
                  onChange={(e) => setCarDistancePerWeek(e.target.value)}
                  className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="car-fuel" className="block text-xs font-semibold text-slate-700">
                  Car Fuel Type
                </label>
                <select
                  id="car-fuel"
                  value={carFuelType}
                  onChange={(e) => setCarFuelType(e.target.value)}
                  className="mt-1 h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                >
                  <option value="petrol">Petrol / Gasoline</option>
                  <option value="diesel">Diesel</option>
                  <option value="hybrid">Hybrid</option>
                  <option value="electric">Electric (EV)</option>
                </select>
              </div>
              <div>
                <label htmlFor="moto-dist" className="block text-xs font-semibold text-slate-700">
                  Motorcycle ({distUnit}/week)
                </label>
                <input
                  id="moto-dist"
                  type="number"
                  min="0"
                  value={motorcycleDistancePerWeek}
                  onChange={(e) => setMotorcycleDistancePerWeek(e.target.value)}
                  className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="bus-dist" className="block text-xs font-semibold text-slate-700">
                  Bus ({distUnit}/week)
                </label>
                <input
                  id="bus-dist"
                  type="number"
                  min="0"
                  value={busDistancePerWeek}
                  onChange={(e) => setBusDistancePerWeek(e.target.value)}
                  className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="train-dist" className="block text-xs font-semibold text-slate-700">
                  Train ({distUnit}/week)
                </label>
                <input
                  id="train-dist"
                  type="number"
                  min="0"
                  value={trainDistancePerWeek}
                  onChange={(e) => setTrainDistancePerWeek(e.target.value)}
                  className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="metro-dist" className="block text-xs font-semibold text-slate-700">
                  Metro / Subway ({distUnit}/week)
                </label>
                <input
                  id="metro-dist"
                  type="number"
                  min="0"
                  value={metroDistancePerWeek}
                  onChange={(e) => setMetroDistancePerWeek(e.target.value)}
                  className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="air-dist" className="block text-xs font-semibold text-slate-700">
                  Air Travel ({distUnit}/year)
                </label>
                <input
                  id="air-dist"
                  type="number"
                  min="0"
                  value={airTravelDistancePerYear}
                  onChange={(e) => setAirTravelDistancePerYear(e.target.value)}
                  className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="walk-dist" className="block text-xs font-semibold text-slate-700">
                  Walking ({distUnit}/week)
                </label>
                <input
                  id="walk-dist"
                  type="number"
                  min="0"
                  value={walkingDistancePerWeek}
                  onChange={(e) => setWalkingDistancePerWeek(e.target.value)}
                  className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="cycle-dist" className="block text-xs font-semibold text-slate-700">
                  Cycling ({distUnit}/week)
                </label>
                <input
                  id="cycle-dist"
                  type="number"
                  min="0"
                  value={cyclingDistancePerWeek}
                  onChange={(e) => setCyclingDistancePerWeek(e.target.value)}
                  className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
            </div>
          </fieldset>

          {/* Electricity, Lifestyle & Waste */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="elec-kwh" className="block text-xs font-bold text-[#14532D]">
                3. Monthly Electricity (kWh)
              </label>
              <input
                id="elec-kwh"
                type="number"
                min="0"
                value={monthlyKwh}
                onChange={(e) => setMonthlyKwh(e.target.value)}
                className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="diet-select" className="block text-xs font-bold text-[#14532D]">
                4. Diet Category
              </label>
              <select
                id="diet-select"
                value={diet}
                onChange={(e) => setDiet(e.target.value)}
                className="mt-1 h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
              >
                <option value="vegan">Vegan (Plant-based)</option>
                <option value="vegetarian">Vegetarian</option>
                <option value="pescatarian">Pescatarian</option>
                <option value="moderate_meat">Moderate Meat</option>
                <option value="high_meat">High Meat</option>
              </select>
            </div>
            <div>
              <label htmlFor="habit-select" className="block text-xs font-bold text-[#14532D]">
                5. Consumption Habits
              </label>
              <select
                id="habit-select"
                value={consumptionHabit}
                onChange={(e) => setConsumptionHabit(e.target.value)}
                className="mt-1 h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
              >
                <option value="minimalist">Minimalist / Second-hand focused</option>
                <option value="average">Average consumer goods</option>
                <option value="frequent">Frequent new electronics & apparel</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="waste-amt" className="block text-xs font-bold text-[#14532D]">
                  6. Waste ({massUnit}/wk)
                </label>
                <input
                  id="waste-amt"
                  type="number"
                  min="0"
                  value={weeklyWaste}
                  onChange={(e) => setWeeklyWaste(e.target.value)}
                  className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="waste-method" className="block text-xs font-bold text-[#14532D]">
                  Method
                </label>
                <select
                  id="waste-method"
                  value={managementMethod}
                  onChange={(e) => setManagementMethod(e.target.value)}
                  className="mt-1 h-11 w-full rounded-xl border border-slate-300 bg-white px-2 text-xs"
                >
                  <option value="landfill">Landfill</option>
                  <option value="mixed_recycling">Mixed Recycling</option>
                  <option value="compost_and_recycle">Compost + Recycle</option>
                  <option value="zero_waste">Zero-Waste</option>
                </select>
              </div>
            </div>
          </div>

          {error && <p role="alert" className="text-sm font-semibold text-red-700">{error}</p>}
          {saveNotice && <p role="status" className="text-sm font-semibold text-emerald-700">{saveNotice}</p>}

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="submit"
              disabled={calculating}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#14532D] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-900 disabled:opacity-60"
            >
              <Calculator className="h-4 w-4 text-[#10B981]" />
              {calculating ? 'Calculating...' : 'Calculate Footprint'}
            </button>

            {isAuthenticated && (
              <button
                type="button"
                onClick={() => runCalculation(true)}
                disabled={calculating}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#10B981] px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-600 disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                Calculate & Save History
              </button>
            )}
          </div>
        </form>

        {/* Results Panel */}
        <div className="space-y-6 lg:col-span-5">
          {!result ? (
            <div className="rounded-2xl border border-emerald-100 bg-white p-8 text-center shadow-xs">
              <Leaf className="mx-auto h-10 w-10 text-[#10B981]" />
              <h2 className="mt-3 text-lg font-bold text-[#14532D]">Ready to Measure Your Impact</h2>
              <p className="mt-2 text-sm text-slate-600">
                Adjust your travel, electricity, diet, and waste habits on the left, then click{' '}
                <strong>Calculate Footprint</strong> to see your breakdown and recommendations.
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-2xl border border-emerald-100 bg-white p-4 text-center shadow-xs">
                  <p className="text-xs font-semibold text-slate-500">Daily</p>
                  <p className="mt-1 text-xl font-extrabold text-[#14532D]">
                    {formatNumber(result.results.dailyKgCo2e)} kg
                  </p>
                </div>
                <div className="rounded-2xl border border-emerald-100 bg-white p-4 text-center shadow-xs">
                  <p className="text-xs font-semibold text-slate-500">Monthly</p>
                  <p className="mt-1 text-xl font-extrabold text-[#14532D]">
                    {formatNumber(result.results.monthlyKgCo2e)} kg
                  </p>
                </div>
                <div className="rounded-2xl border border-emerald-200 bg-[#DCFCE7] p-4 text-center shadow-xs">
                  <p className="text-xs font-bold text-[#14532D]">Annual</p>
                  <p className="mt-1 text-xl font-extrabold text-[#14532D]">
                    {formatNumber(result.results.annualKgCo2e / 1000, { maximumFractionDigits: 2 })} t
                  </p>
                </div>
              </div>

              {/* Pie & Comparison Charts */}
              <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs">
                <h2 className="text-base font-bold text-[#14532D]">Category Breakdown (kg CO2e/year)</h2>
                <div className="mt-3 h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={72} label>
                        {pieData.map((entry, idx) => (
                          <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <h3 className="mt-4 text-sm font-bold text-[#14532D]">Benchmark Comparison (tonnes CO2e/yr)</h3>
                <div className="mt-2 h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={comparisonData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="tonnes" fill="#10B981" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Recommendations */}
              <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs">
                <h2 className="text-base font-bold text-[#14532D]">Personalized Reduction Actions</h2>
                <ul className="mt-3 space-y-3">
                  {result.recommendations.map((rec, i) => (
                    <li key={i} className="rounded-xl bg-[#F8FAF5] p-3.5 text-sm">
                      <p className="font-bold text-[#14532D]">{rec.title}</p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">{rec.detail}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Saved History for Logged-In Users */}
      {isAuthenticated && (
        <section className="mt-10 rounded-2xl border border-emerald-100 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-[#14532D]" />
            <h2 className="text-lg font-bold text-[#14532D]">Your Saved Carbon History</h2>
          </div>
          {history.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">No saved calculations yet. Click "Calculate & Save History" above.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <caption className="visually-hidden">Saved carbon footprint calculations</caption>
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                    <th scope="col" className="py-2 pr-4">Date</th>
                    <th scope="col" className="py-2 pr-4">Location</th>
                    <th scope="col" className="py-2 pr-4">Annual CO2e</th>
                    <th scope="col" className="py-2 pr-4">Grid Factor</th>
                    <th scope="col" className="py-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((item) => (
                    <tr key={item._id} className="border-b border-slate-100">
                      <td className="py-2.5 pr-4">{formatDate(item.createdAt)}</td>
                      <td className="py-2.5 pr-4">{item.location?.country || 'Global'}</td>
                      <td className="py-2.5 pr-4 font-bold text-[#14532D]">
                        {formatNumber(item.results?.annualKgCo2e)} kg
                      </td>
                      <td className="py-2.5 pr-4 text-xs text-slate-600">
                        {item.inputs?.electricity?.gridFactorKgPerKwh} kg/kWh
                      </td>
                      <td className="py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteHistory(item._id)}
                          aria-label="Delete calculation entry"
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Assumptions Dialog */}
      <ModalDialog
        open={assumptionsOpen}
        onClose={() => setAssumptionsOpen(false)}
        title="Calculation Methodology & Emission Factors"
      >
        <div className="space-y-4 text-sm text-slate-700">
          <p>
            GreenCity uses configurable, documented reference emission factors (v{factorsCatalog?.version || '2025.1'}) so users worldwide can understand how estimates are computed.
          </p>
          <ul className="list-disc space-y-1.5 pl-5 text-xs">
            <li>
              <strong>Transportation:</strong> Petrol car ~0.171 kg/km, Diesel ~0.168 kg/km, Hybrid ~0.115 kg/km, EV ~0.047 kg/km, Bus ~0.089 kg/km, Train ~0.035 kg/km, Metro ~0.028 kg/km, Air ~0.185 kg/km. Walking & cycling are 0 kg/km.
            </li>
            <li>
              <strong>Electricity:</strong> Monthly kWh × 12 × regional grid carbon intensity (ranging from ~0.015 kg/kWh in hydro/geothermal grids like Iceland to ~0.785 kg/kWh in coal-heavy grids, with 0.475 kg/kWh global fallback).
            </li>
            <li>
              <strong>Lifestyle & Waste:</strong> Peer-reviewed dietary lifecycle averages and household waste treatment methane/diversion factors.
            </li>
          </ul>
          <p className="rounded-xl bg-emerald-50 p-3 text-xs font-medium text-[#14532D]">
            Disclaimer: Results are educational personal estimates for sustainability planning, not certified corporate GHG audits.
          </p>
        </div>
      </ModalDialog>
    </div>
  );
}

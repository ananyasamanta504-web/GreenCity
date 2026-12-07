import { useEffect, useState } from 'react';
import { Building2, Database, Globe2, Leaf, Mail, Recycle, ShieldCheck, Trees, Users } from 'lucide-react';
import { apiRequest } from '../services/api';

const PILLARS = [
  { title: 'Sustainable Urban Planning', desc: 'Designing compact, walkable, transit-oriented cities with integrated green corridors.', icon: Building2 },
  { title: 'Environmental Sustainability', desc: 'Balancing resource consumption with ecological regeneration across air, water, and soil.', icon: Leaf },
  { title: 'Social Equity', desc: 'Ensuring clean air, safe public green spaces, and climate resilience reach every neighborhood.', icon: Users },
  { title: 'Sustainable Mobility', desc: 'Prioritizing walking, cycling, electric rail, and clean public transit over private fossil vehicles.', icon: Globe2 },
  { title: 'Green Infrastructure', desc: 'Urban forests, bioswales, permeable surfaces, and rooftop solar that cool cities naturally.', icon: Trees },
  { title: 'Waste Management', desc: 'Zero-waste loops through source segregation, composting, and verified recycling networks.', icon: Recycle },
  { title: 'Climate Action', desc: 'Transparent personal and municipal emissions tracking paired with measurable reduction goals.', icon: ShieldCheck },
  { title: 'Biodiversity', desc: 'Protecting native species habitats, pollinators, wetlands, and urban tree canopies.', icon: Leaf }
];

export default function AboutPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = 'About & Trust | GreenCity – One Earth, One Future';
  }, []);

  const handleContact = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus('');
    try {
      const res = await apiRequest('/community/contact', {
        method: 'POST',
        body: JSON.stringify({ name, email, country, subject, message })
      });
      setStatus(res.message);
      setName('');
      setEmail('');
      setCountry('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setStatus(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="rounded-3xl bg-gradient-to-br from-[#14532D] to-emerald-900 p-8 text-white sm:p-12">
        <span className="inline-block rounded-full bg-emerald-800/80 px-3 py-1 text-xs font-bold text-[#BAE6FD]">
          Global Initiative • Trust & Transparency
        </span>
        <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">About GreenCity – One Earth, One Future</h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-emerald-50">
          GreenCity is a global environmental awareness and sustainable urban planning initiative built to serve communities in every country.
        </p>
        <blockquote className="mt-5 rounded-2xl bg-white/10 p-5 text-sm font-medium italic text-emerald-50">
          “To connect people, communities, and cities through technology and environmental awareness to build a healthier, greener, and more sustainable planet.”
        </blockquote>
      </div>

      {/* Core Pillars */}
      <section className="mt-10">
        <h2 className="text-2xl font-extrabold text-[#14532D]">Project Objectives & Sustainability Pillars</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((p) => {
            const Icon = p.icon;
            return (
              <div key={p.title} className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs">
                <Icon className="h-6 w-6 text-[#10B981]" />
                <h3 className="mt-3 font-bold text-[#14532D]">{p.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{p.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Data Sources & Team */}
      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <section className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2">
            <Database className="h-5 w-5 text-[#14532D]" />
            <h2 className="text-xl font-bold text-[#14532D]">Verified Data Sources & Integrity Policy</h2>
          </div>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
            <li>• <strong>Open-Meteo Weather & Air Quality API:</strong> Global gridded weather forecasts, US/EU AQI, PM2.5, and PM10 with timestamps.</li>
            <li>• <strong>NASA EONET v3:</strong> Open Earth Observatory natural environmental hazard tracking worldwide.</li>
            <li>• <strong>World Bank Open Data:</strong> Historical country-level CO2 per capita, renewable energy share, and forest coverage.</li>
            <li>• <strong>OpenStreetMap & Overpass API:</strong> Community-verified global parks, forests, recycling stations, and transit nodes.</li>
            <li>• <strong>WAQI & OpenAQ (Optional Keyed Ground Stations):</strong> Station-level air monitoring when server tokens are configured.</li>
          </ul>
          <p className="mt-4 rounded-xl bg-[#DCFCE7]/60 p-3 text-xs font-medium text-[#14532D]">
            Zero Fabrication Policy: Whenever an API provider lacks coverage for a selected location, GreenCity explicitly reports unavailability rather than displaying synthetic readings.
          </p>
        </section>

        {/* Project Team & Contact Form */}
        <section className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2">
            <Mail className="h-5 w-5 text-[#14532D]" />
            <h2 className="text-xl font-bold text-[#14532D]">Project Team & Contact</h2>
          </div>
          <p className="mt-2 text-xs text-slate-600">
            Maintained by the GreenCity Global Sustainability Engineering Collective • Contact: <span className="font-semibold">contact@greencity.global</span>
          </p>

          <form onSubmit={handleContact} className="mt-4 space-y-3 text-sm">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-semibold text-slate-700">
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3"
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="block text-xs font-semibold text-slate-700">
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3"
                />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-country" className="block text-xs font-semibold text-slate-700">
                  Country
                </label>
                <input
                  id="contact-country"
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3"
                />
              </div>
              <div>
                <label htmlFor="contact-subject" className="block text-xs font-semibold text-slate-700">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3"
                />
              </div>
            </div>
            <div>
              <label htmlFor="contact-msg" className="block text-xs font-semibold text-slate-700">
                Message (min 10 characters)
              </label>
              <textarea
                id="contact-msg"
                required
                minLength={10}
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 p-3"
              />
            </div>

            {status && <p role="status" className="text-xs font-semibold text-emerald-700">{status}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="min-h-[46px] rounded-xl bg-[#14532D] px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-900 disabled:opacity-60"
            >
              {submitting ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}

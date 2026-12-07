import { useEffect, useState } from 'react';
import { Check, Flag, Mail, MapPin, PlusCircle, ShieldCheck, Trash2, Trees, Trophy, Users, X } from 'lucide-react';
import { apiRequest } from '../services/api';
import { useI18n } from '../context/I18nContext';

export default function AdminDashboardPage() {
  const { formatDate } = useI18n();
  const [tab, setTab] = useState('locations');
  const [analytics, setAnalytics] = useState(null);
  const [locations, setLocations] = useState([]);
  const [users, setUsers] = useState([]);
  const [reports, setReports] = useState([]);
  const [messages, setMessages] = useState([]);
  const [notice, setNotice] = useState('');

  // Quick publish forms
  const [driveTitle, setDriveTitle] = useState('');
  const [driveCountry, setDriveCountry] = useState('');
  const [driveCity, setDriveCity] = useState('');
  const [driveOrganizer, setDriveOrganizer] = useState('GreenCity Global Volunteers');
  const [driveLat, setDriveLat] = useState('0');
  const [driveLng, setDriveLng] = useState('0');
  const [driveDate, setDriveDate] = useState('');
  const [driveTrees, setDriveTrees] = useState(200);
  const [driveDesc, setDriveDesc] = useState('');

  const [challengeTitle, setChallengeTitle] = useState('');
  const [challengeCategory, setChallengeCategory] = useState('reduce_plastic');
  const [challengePoints, setChallengePoints] = useState(45);
  const [challengeDesc, setChallengeDesc] = useState('');

  const [locName, setLocName] = useState('');
  const [locCategory, setLocCategory] = useState('park');
  const [locCountry, setLocCountry] = useState('');
  const [locCity, setLocCity] = useState('');
  const [locLat, setLocLat] = useState('');
  const [locLng, setLocLng] = useState('');
  const [locDesc, setLocDesc] = useState('');

  const loadAll = async () => {
    try {
      const [aRes, lRes, uRes, rRes, mRes] = await Promise.all([
        apiRequest('/admin/analytics'),
        apiRequest('/admin/locations'),
        apiRequest('/admin/users'),
        apiRequest('/admin/reports'),
        apiRequest('/admin/messages')
      ]);
      setAnalytics(aRes.analytics);
      setLocations(lRes.locations || []);
      setUsers(uRes.users || []);
      setReports(rRes.reports || []);
      setMessages(mRes.messages || []);
    } catch (err) {
      setNotice(err.message);
    }
  };

  useEffect(() => {
    document.title = 'Global Admin Dashboard | GreenCity';
    loadAll();
  }, []);

  const handleVerifyLocation = async (id, verificationStatus) => {
    try {
      await apiRequest(`/admin/locations/${id}/verify`, {
        method: 'PATCH',
        body: JSON.stringify({ verificationStatus })
      });
      setNotice(`Location updated to ${verificationStatus}.`);
      loadAll();
    } catch (err) {
      setNotice(err.message);
    }
  };

  const handleCreateVerifiedLocation = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/admin/locations', {
        method: 'POST',
        body: JSON.stringify({
          name: locName,
          category: locCategory,
          country: locCountry,
          city: locCity,
          lat: Number(locLat),
          lng: Number(locLng),
          description: locDesc
        })
      });
      setLocName('');
      setLocDesc('');
      setNotice('Verified global location published to the World Green Map.');
      loadAll();
    } catch (err) {
      setNotice(err.message);
    }
  };

  const handleDeleteLocation = async (id) => {
    try {
      await apiRequest(`/admin/locations/${id}`, { method: 'DELETE' });
      setNotice('Location removed.');
      loadAll();
    } catch (err) {
      setNotice(err.message);
    }
  };

  const handleToggleUserActive = async (u) => {
    try {
      await apiRequest(`/admin/users/${u._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !u.isActive })
      });
      setNotice(`Updated account status for ${u.email}.`);
      loadAll();
    } catch (err) {
      setNotice(err.message);
    }
  };

  const handleResolveReport = async (id, status, hideTarget = false) => {
    try {
      await apiRequest(`/admin/reports/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, hideTarget })
      });
      setNotice(`Report marked ${status}.`);
      loadAll();
    } catch (err) {
      setNotice(err.message);
    }
  };

  const handlePublishDrive = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/admin/drives', {
        method: 'POST',
        body: JSON.stringify({
          title: driveTitle,
          description: driveDesc,
          organizer: driveOrganizer,
          country: driveCountry,
          city: driveCity,
          lat: Number(driveLat),
          lng: Number(driveLng),
          eventDate: driveDate,
          targetTrees: Number(driveTrees)
        })
      });
      setDriveTitle('');
      setDriveDesc('');
      setNotice('Plantation drive published globally.');
      loadAll();
    } catch (err) {
      setNotice(err.message);
    }
  };

  const handlePublishChallenge = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/admin/challenges', {
        method: 'POST',
        body: JSON.stringify({
          title: challengeTitle,
          description: challengeDesc,
          category: challengeCategory,
          pointsReward: Number(challengePoints)
        })
      });
      setChallengeTitle('');
      setChallengeDesc('');
      setNotice('Weekly challenge published.');
      loadAll();
    } catch (err) {
      setNotice(err.message);
    }
  };

  const handleUpdateMessage = async (id, status) => {
    try {
      await apiRequest(`/admin/messages/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      setNotice(`Message marked ${status}.`);
      loadAll();
    } catch (err) {
      setNotice(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#14532D] text-white">
          <ShieldCheck className="h-6 w-6 text-[#10B981]" />
        </span>
        <div>
          <h1 className="text-3xl font-extrabold text-[#14532D]">Global Admin Dashboard</h1>
          <p className="text-sm text-slate-600">
            Verify community map submissions, publish campaigns, moderate reports, and oversee global analytics.
          </p>
        </div>
      </div>

      {notice && (
        <div role="status" className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-[#14532D]">
          {notice}
        </div>
      )}

      {/* Analytics Row */}
      {analytics && (
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-xl border border-emerald-100 bg-white p-4">
            <p className="text-xs font-semibold text-slate-500">Users / Countries</p>
            <p className="mt-1 text-2xl font-extrabold text-[#14532D]">
              {analytics.totalUsers} / {analytics.countriesRepresented}
            </p>
          </div>
          <div className="rounded-xl border border-emerald-100 bg-white p-4">
            <p className="text-xs font-semibold text-slate-500">Pending Map Locations</p>
            <p className="mt-1 text-2xl font-extrabold text-amber-600">{analytics.pendingLocations}</p>
          </div>
          <div className="rounded-xl border border-emerald-100 bg-white p-4">
            <p className="text-xs font-semibold text-slate-500">Verified Locations</p>
            <p className="mt-1 text-2xl font-extrabold text-[#10B981]">{analytics.verifiedLocations}</p>
          </div>
          <div className="rounded-xl border border-emerald-100 bg-white p-4">
            <p className="text-xs font-semibold text-slate-500">Open Reports</p>
            <p className="mt-1 text-2xl font-extrabold text-red-700">{analytics.openReports}</p>
          </div>
          <div className="rounded-xl border border-emerald-100 bg-white p-4">
            <p className="text-xs font-semibold text-slate-500">New Contact Messages</p>
            <p className="mt-1 text-2xl font-extrabold text-[#14532D]">{analytics.newMessages}</p>
          </div>
        </div>
      )}

      {/* Tab Selector */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3" role="tablist">
        {[
          { id: 'locations', label: 'Map Locations', icon: MapPin },
          { id: 'campaigns', label: 'Drives & Challenges', icon: Trees },
          { id: 'users', label: 'Users', icon: Users },
          { id: 'reports', label: 'Moderation Reports', icon: Flag },
          { id: 'messages', label: 'Contact Messages', icon: Mail }
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                tab === item.id ? 'bg-[#14532D] text-white' : 'bg-white text-slate-700 hover:bg-emerald-50'
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      <div className="mt-6">
        {tab === 'locations' && (
          <div className="space-y-5">
            <form onSubmit={handleCreateVerifiedLocation} className="space-y-3 rounded-2xl border border-emerald-100 bg-white p-5">
              <h2 className="flex items-center gap-2 text-base font-bold text-[#14532D]">
                <PlusCircle className="h-4 w-4 text-[#10B981]" /> Add Verified Global Location
              </h2>
              <div className="grid gap-2 sm:grid-cols-4">
                <input type="text" required placeholder="Location Name" value={locName} onChange={(e) => setLocName(e.target.value)} className="h-10 rounded-xl border border-slate-300 px-3 text-sm sm:col-span-2" />
                <select value={locCategory} onChange={(e) => setLocCategory(e.target.value)} className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm">
                  <option value="park">Park</option>
                  <option value="forest">Forest</option>
                  <option value="garden">Garden</option>
                  <option value="protected_area">Protected Area</option>
                  <option value="green_space">Green Space</option>
                  <option value="tree_plantation">Tree Plantation</option>
                  <option value="recycling">Recycling</option>
                  <option value="waste_collection">Waste Collection</option>
                  <option value="renewable_energy">Renewable Energy</option>
                  <option value="public_transport">Public Transport</option>
                </select>
                <input type="text" required placeholder="Country" value={locCountry} onChange={(e) => setLocCountry(e.target.value)} className="h-10 rounded-xl border border-slate-300 px-3 text-sm" />
              </div>
              <div className="grid gap-2 sm:grid-cols-4">
                <input type="text" placeholder="City" value={locCity} onChange={(e) => setLocCity(e.target.value)} className="h-10 rounded-xl border border-slate-300 px-3 text-sm" />
                <input type="number" step="any" required placeholder="Latitude" value={locLat} onChange={(e) => setLocLat(e.target.value)} className="h-10 rounded-xl border border-slate-300 px-3 text-sm" />
                <input type="number" step="any" required placeholder="Longitude" value={locLng} onChange={(e) => setLocLng(e.target.value)} className="h-10 rounded-xl border border-slate-300 px-3 text-sm" />
                <button type="submit" className="h-10 rounded-xl bg-[#14532D] px-4 text-xs font-bold text-white hover:bg-emerald-900">
                  Publish Verified
                </button>
              </div>
              <input type="text" placeholder="Short description (optional)" value={locDesc} onChange={(e) => setLocDesc(e.target.value)} className="h-10 w-full rounded-xl border border-slate-300 px-3 text-sm" />
            </form>

            <div className="space-y-3">
              {locations.map((loc) => (
                <div key={loc._id} className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
                  <div>
                    <span
                      className={`inline-block rounded px-2 py-0.5 text-[11px] font-bold ${
                        loc.verificationStatus === 'verified'
                          ? 'bg-emerald-100 text-emerald-900'
                          : loc.verificationStatus === 'rejected'
                            ? 'bg-red-100 text-red-900'
                            : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {loc.verificationStatus}
                    </span>
                    <h2 className="mt-1 font-bold text-slate-900">{loc.name}</h2>
                    <p className="text-xs text-slate-600">
                      {loc.category} • {[loc.city, loc.country].filter(Boolean).join(', ')} ({loc.coordinates.lat}, {loc.coordinates.lng})
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleVerifyLocation(loc._id, 'verified')}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#10B981] px-3 py-1.5 text-xs font-bold text-white"
                    >
                      <Check className="h-3.5 w-3.5" /> Verify
                    </button>
                    <button
                      type="button"
                      onClick={() => handleVerifyLocation(loc._id, 'rejected')}
                      className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white"
                    >
                      <X className="h-3.5 w-3.5" /> Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteLocation(loc._id)}
                      aria-label={`Delete location ${loc.name}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'campaigns' && (
          <div className="grid gap-6 lg:grid-cols-2">
            <form onSubmit={handlePublishDrive} className="space-y-3 rounded-2xl border border-emerald-100 bg-white p-6">
              <h2 className="flex items-center gap-2 text-lg font-bold text-[#14532D]">
                <Trees className="h-5 w-5" /> Publish Plantation Drive
              </h2>
              <input type="text" required placeholder="Drive Title" value={driveTitle} onChange={(e) => setDriveTitle(e.target.value)} className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm" />
              <div className="grid grid-cols-2 gap-2">
                <input type="text" required placeholder="Country" value={driveCountry} onChange={(e) => setDriveCountry(e.target.value)} className="h-11 rounded-xl border border-slate-300 px-3 text-sm" />
                <input type="text" required placeholder="City" value={driveCity} onChange={(e) => setDriveCity(e.target.value)} className="h-11 rounded-xl border border-slate-300 px-3 text-sm" />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <input type="number" step="any" required placeholder="Lat" value={driveLat} onChange={(e) => setDriveLat(e.target.value)} className="h-11 rounded-xl border border-slate-300 px-3 text-sm" />
                <input type="number" step="any" required placeholder="Lng" value={driveLng} onChange={(e) => setDriveLng(e.target.value)} className="h-11 rounded-xl border border-slate-300 px-3 text-sm" />
                <input type="number" required placeholder="Target Trees" value={driveTrees} onChange={(e) => setDriveTrees(e.target.value)} className="h-11 rounded-xl border border-slate-300 px-3 text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input type="date" required value={driveDate} onChange={(e) => setDriveDate(e.target.value)} className="h-11 rounded-xl border border-slate-300 px-3 text-sm" />
                <input type="text" required placeholder="Organizer" value={driveOrganizer} onChange={(e) => setDriveOrganizer(e.target.value)} className="h-11 rounded-xl border border-slate-300 px-3 text-sm" />
              </div>
              <textarea required rows={2} placeholder="Drive description..." value={driveDesc} onChange={(e) => setDriveDesc(e.target.value)} className="w-full rounded-xl border border-slate-300 p-3 text-sm" />
              <button type="submit" className="rounded-xl bg-[#14532D] px-5 py-2.5 text-sm font-bold text-white">
                Publish Drive
              </button>
            </form>

            <form onSubmit={handlePublishChallenge} className="space-y-3 rounded-2xl border border-emerald-100 bg-white p-6">
              <h2 className="flex items-center gap-2 text-lg font-bold text-[#14532D]">
                <Trophy className="h-5 w-5" /> Create Weekly Challenge
              </h2>
              <input type="text" required placeholder="Challenge Title" value={challengeTitle} onChange={(e) => setChallengeTitle(e.target.value)} className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm" />
              <div className="grid grid-cols-2 gap-2">
                <select value={challengeCategory} onChange={(e) => setChallengeCategory(e.target.value)} className="h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm">
                  <option value="reduce_plastic">Reduce Plastic</option>
                  <option value="save_electricity">Save Electricity</option>
                  <option value="public_transport">Public Transport</option>
                  <option value="save_water">Save Water</option>
                  <option value="plant_trees">Plant Trees</option>
                  <option value="recycle_waste">Recycle Waste</option>
                </select>
                <input type="number" min={5} max={500} value={challengePoints} onChange={(e) => setChallengePoints(e.target.value)} className="h-11 rounded-xl border border-slate-300 px-3 text-sm" />
              </div>
              <textarea required rows={3} placeholder="Challenge instructions..." value={challengeDesc} onChange={(e) => setChallengeDesc(e.target.value)} className="w-full rounded-xl border border-slate-300 p-3 text-sm" />
              <button type="submit" className="rounded-xl bg-[#10B981] px-5 py-2.5 text-sm font-bold text-white">
                Create Weekly Challenge
              </button>
            </form>
          </div>
        )}

        {tab === 'users' && (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-4">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                  <th className="py-2">Name</th>
                  <th className="py-2">Email</th>
                  <th className="py-2">Location</th>
                  <th className="py-2">Role</th>
                  <th className="py-2">Score</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} className="border-b border-slate-100">
                    <td className="py-2.5 font-semibold">{u.fullName}</td>
                    <td className="py-2.5 text-xs">{u.email}</td>
                    <td className="py-2.5 text-xs">{u.city}, {u.country}</td>
                    <td className="py-2.5 text-xs font-bold uppercase">{u.role}</td>
                    <td className="py-2.5 font-bold text-[#14532D]">{u.greenScore}</td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleToggleUserActive(u)}
                        className={`rounded-lg px-3 py-1 text-xs font-bold ${
                          u.isActive ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'reports' && (
          <div className="space-y-3">
            {reports.length === 0 ? (
              <p className="text-sm text-slate-500">No moderation reports submitted.</p>
            ) : (
              reports.map((r) => (
                <div key={r._id} className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
                  <div>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-bold uppercase">{r.targetType} • {r.status}</span>
                    <p className="mt-1 text-sm font-medium">{r.reason}</p>
                    <p className="text-xs text-slate-500">{formatDate(r.createdAt)}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleResolveReport(r._id, 'resolved', true)}
                      className="rounded-lg bg-red-700 px-3 py-1.5 text-xs font-bold text-white"
                    >
                      Hide Target & Resolve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleResolveReport(r._id, 'dismissed', false)}
                      className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'messages' && (
          <div className="space-y-3">
            {messages.length === 0 ? (
              <p className="text-sm text-slate-500">No contact messages received yet.</p>
            ) : (
              messages.map((m) => (
                <div key={m._id} className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#14532D]">{m.subject}</span>
                    <span className="rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-bold uppercase">{m.status}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    From {m.name} ({m.email}) • {m.country} • {formatDate(m.createdAt)}
                  </p>
                  <p className="mt-2 text-sm text-slate-700">{m.message}</p>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleUpdateMessage(m._id, 'resolved')}
                      className="rounded-lg bg-[#14532D] px-3 py-1 text-xs font-bold text-white"
                    >
                      Mark Resolved
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

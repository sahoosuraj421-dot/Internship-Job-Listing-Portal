import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Plus, Pencil, Trash2, LogOut, Loader2, ShieldCheck, Eye, EyeOff, Search,
  Briefcase, CheckCircle2, Users, Hourglass, ExternalLink, AlertTriangle,
} from 'lucide-react';
import { adminApi, getToken, setToken, resolveResumeUrl } from '../api/client';
import OpportunityForm from '../components/OpportunityForm';
import { APPLICATION_STATUS_STYLES, LISTING_STATUS_STYLES } from '../utils/format';

const STATUSES = ['PENDING', 'REVIEWED', 'ACCEPTED', 'REJECTED'];

function Login({ onLogin }) {
  const [c, setC] = useState({ username: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      setToken(await adminApi.login(c));
      onLogin();
    } catch (x) {
      setErr(x.userMessage);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-md px-4 py-14">
      <form onSubmit={submit} className="card fade-in space-y-4 p-6 sm:p-8">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="mt-3 text-xl font-extrabold text-slate-900">Admin Portal Sign In</h1>
          <p className="mt-1 text-xs text-slate-500">
            Use your administrator credentials from <code className="rounded bg-slate-100 px-1 py-0.5">backend/.env</code>
          </p>
        </div>

        <div>
          <label htmlFor="admin-user" className="mb-1 block text-sm font-semibold text-slate-700">Username</label>
          <input
            id="admin-user"
            className="input"
            placeholder="admin"
            value={c.username}
            onChange={(e) => setC({ ...c, username: e.target.value })}
          />
        </div>

        <div>
          <label htmlFor="admin-pass" className="mb-1 block text-sm font-semibold text-slate-700">Password</label>
          <div className="relative">
            <input
              id="admin-pass"
              className="input pr-10"
              type={showPw ? 'text' : 'password'}
              placeholder="Enter password"
              value={c.password}
              onChange={(e) => setC({ ...c, password: e.target.value })}
            />
            <button
              type="button"
              onClick={() => setShowPw((s) => !s)}
              aria-label={showPw ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            >
              {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {err && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{err}</p>}

        <button className="btn w-full !py-3" disabled={busy}>
          {busy && <Loader2 className="h-4 w-4 animate-spin" />} Sign In to Dashboard
        </button>
      </form>
    </main>
  );
}

export default function AdminDashboardPage() {
  const [authed, setAuthed] = useState(!!getToken());
  const [tab, setTab] = useState('listings');
  const [listings, setListings] = useState([]);
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [query, setQuery] = useState('');
  const [appStatusFilter, setAppStatusFilter] = useState('');
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3500);
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setError('');
      const [l, a] = await Promise.all([adminApi.listOpportunities(), adminApi.listApplications()]);
      setListings(l);
      setApps(a);
    } catch (e) {
      setError(e.userMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const out = () => setAuthed(false);
    window.addEventListener('admin-logout', out);
    return () => window.removeEventListener('admin-logout', out);
  }, []);

  useEffect(() => {
    if (authed) load();
  }, [authed, load]);

  const filteredListings = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return listings;
    return listings.filter((j) =>
      [j.title, j.companyName, j.domain, j.location].some((v) => v?.toLowerCase().includes(q)),
    );
  }, [listings, query]);

  const filteredApps = useMemo(() => {
    const q = query.trim().toLowerCase();
    return apps.filter((a) => {
      if (appStatusFilter && a.status !== appStatusFilter) return false;
      if (!q) return true;
      return [a.applicant?.fullName, a.applicant?.email, a.opportunityId?.title, a.opportunityId?.companyName].some((v) =>
        v?.toLowerCase().includes(q),
      );
    });
  }, [apps, query, appStatusFilter]);

  if (!authed) return <Login onLogin={() => setAuthed(true)} />;

  async function save(form) {
    if (form._id) {
      await adminApi.updateOpportunity(form._id, form);
      notify(`Updated "${form.title}"`);
    } else {
      await adminApi.createOpportunity(form);
      notify(`Published "${form.title}"`);
    }
    setEditing(null);
    load();
  }

  async function handleConfirmDelete() {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await adminApi.deleteOpportunity(confirmDelete._id);
      notify(`Deleted "${confirmDelete.title}"`);
      setConfirmDelete(null);
      load();
    } catch (e) {
      setError(e.userMessage);
    } finally {
      setDeleting(false);
    }
  }

  async function changeStatus(app, status) {
    try {
      await adminApi.setApplicationStatus(app._id, status);
      setApps((a) => a.map((x) => (x._id === app._id ? { ...x, status } : x)));
      notify(`Updated ${app.applicant.fullName}'s status to ${status}`);
    } catch (e) {
      setError(e.userMessage);
    }
  }

  const activeCount = listings.filter((l) => l.status === 'ACTIVE').length;
  const pendingCount = apps.filter((a) => a.status === 'PENDING').length;

  const th = 'px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500';
  const td = 'px-4 py-3.5 align-top text-sm';

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Admin Dashboard</h1>
          <p className="mt-0.5 text-sm text-slate-500">Manage opportunities, review candidates, and update hiring statuses.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn" onClick={() => setEditing({})}>
            <Plus className="h-4 w-4" /> New Listing
          </button>
          <button
            className="btn-ghost"
            onClick={() => {
              setToken(null);
              setAuthed(false);
            }}
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card flex items-center gap-3.5 p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
            <Briefcase className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Listings</p>
            <p className="text-2xl font-extrabold text-slate-900">{listings.length}</p>
          </div>
        </div>
        <div className="card flex items-center gap-3.5 p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Active Roles</p>
            <p className="text-2xl font-extrabold text-slate-900">{activeCount}</p>
          </div>
        </div>
        <div className="card flex items-center gap-3.5 p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Applications</p>
            <p className="text-2xl font-extrabold text-slate-900">{apps.length}</p>
          </div>
        </div>
        <div className="card flex items-center gap-3.5 p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
            <Hourglass className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Pending Review</p>
            <p className="text-2xl font-extrabold text-slate-900">{pendingCount}</p>
          </div>
        </div>
      </div>

      {toast && (
        <div role="status" className="fade-in mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {toast}
        </div>
      )}
      {error && (
        <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
          {error}
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex gap-2">
          <button
            onClick={() => setTab('listings')}
            aria-pressed={tab === 'listings'}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === 'listings' ? 'bg-teal-700 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Listings ({listings.length})
          </button>
          <button
            onClick={() => setTab('apps')}
            aria-pressed={tab === 'apps'}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === 'apps' ? 'bg-teal-700 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Applications ({apps.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={tab === 'listings' ? 'Filter listings…' : 'Filter applicants or roles…'}
              aria-label="Filter table"
              className="input !py-2 !pl-9 text-sm sm:w-64"
            />
          </div>
          {tab === 'apps' && (
            <select
              aria-label="Filter applications by status"
              value={appStatusFilter}
              onChange={(e) => setAppStatusFilter(e.target.value)}
              className="input !w-auto !py-2"
            >
              <option value="">All statuses</option>
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          )}
        </div>
      </div>

      <div className="card mt-4 overflow-x-auto">
        {loading && !listings.length ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading dashboard data…</div>
        ) : tab === 'listings' ? (
          <table className="w-full">
            <thead className="border-b border-slate-100 bg-slate-50/80">
              <tr>
                <th className={th}>Role &amp; Company</th>
                <th className={th}>Domain</th>
                <th className={th}>Location</th>
                <th className={th}>Status</th>
                <th className={th}>Views</th>
                <th className={th}>Applied</th>
                <th className={th}><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredListings.map((j) => (
                <tr key={j._id} className="transition hover:bg-slate-50/60">
                  <td className={td}>
                    <p className="font-bold text-slate-900">{j.title}</p>
                    <p className="text-xs text-slate-500">{j.companyName} · {j.experience}</p>
                  </td>
                  <td className={td}>
                    <span className="tag">{j.domain}</span>
                  </td>
                  <td className={td}>{j.location}</td>
                  <td className={td}>
                    <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-bold ${LISTING_STATUS_STYLES[j.status] || 'bg-slate-100 text-slate-700'}`}>
                      {j.status}
                    </span>
                  </td>
                  <td className={td}>{j.metrics?.viewsCount ?? 0}</td>
                  <td className={td}>{j.metrics?.applicationsCount ?? 0}</td>
                  <td className={`${td} whitespace-nowrap text-right`}>
                    <button
                      aria-label={`Edit ${j.title}`}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-teal-50 hover:text-teal-700"
                      onClick={() => setEditing(j)}
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      aria-label={`Delete ${j.title}`}
                      className="ml-1 rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                      onClick={() => setConfirmDelete(j)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {!filteredListings.length && (
                <tr>
                  <td className="px-4 py-10 text-center text-sm text-slate-500" colSpan={7}>
                    {listings.length ? 'No listings match your filter.' : 'No listings yet. Click "New Listing" to create one.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        ) : (
          <table className="w-full">
            <thead className="border-b border-slate-100 bg-slate-50/80">
              <tr>
                <th className={th}>Applicant</th>
                <th className={th}>Role</th>
                <th className={th}>Resume</th>
                <th className={th}>Applied</th>
                <th className={th}>Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredApps.map((a) => (
                <tr key={a._id} className="transition hover:bg-slate-50/60">
                  <td className={td}>
                    <p className="font-bold text-slate-900">{a.applicant.fullName}</p>
                    <p className="text-xs text-slate-500">{a.applicant.email}</p>
                    <p className="text-xs text-slate-500">{a.applicant.phone}</p>
                  </td>
                  <td className={td}>
                    <p className="font-semibold text-slate-800">{a.opportunityId?.title || 'Deleted listing'}</p>
                    <p className="text-xs text-slate-500">{a.opportunityId?.companyName}</p>
                  </td>
                  <td className={td}>
                    <a
                      href={resolveResumeUrl(a.resumeLink)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-teal-700 hover:bg-teal-50"
                    >
                      {a.resumeOriginalName || 'Open Resume'} <ExternalLink className="h-3 w-3" />
                    </a>
                  </td>
                  <td className={td}>{new Date(a.appliedAt).toLocaleDateString()}</td>
                  <td className={td}>
                    <select
                      aria-label={`Application status for ${a.applicant.fullName}`}
                      className={`rounded-xl border px-2.5 py-1.5 text-xs font-bold focus:outline-none ${APPLICATION_STATUS_STYLES[a.status] || 'border-slate-200 bg-white'}`}
                      value={a.status}
                      onChange={(e) => changeStatus(a, e.target.value)}
                    >
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
              {!filteredApps.length && (
                <tr>
                  <td className="px-4 py-10 text-center text-sm text-slate-500" colSpan={5}>
                    {apps.length ? 'No applications match your filter.' : 'No applications received yet.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {editing && <OpportunityForm initial={editing} onSave={save} onClose={() => setEditing(null)} />}

      {confirmDelete && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]" role="dialog" aria-modal="true">
          <div className="fade-in w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Delete this listing?</h2>
                <p className="mt-1 text-sm text-slate-600">
                  This will permanently remove <span className="font-semibold text-slate-900">&ldquo;{confirmDelete.title}&rdquo;</span> and all associated applications.
                </p>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" className="btn-ghost" onClick={() => setConfirmDelete(null)} disabled={deleting}>
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50"
              >
                {deleting && <Loader2 className="h-4 w-4 animate-spin" />} Delete Listing
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

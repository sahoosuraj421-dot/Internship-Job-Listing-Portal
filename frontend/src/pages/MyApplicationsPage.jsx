import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileCheck2, ExternalLink, Clock, Briefcase, MapPin, LogIn, UserPlus, CheckCircle2, Hourglass,
} from 'lucide-react';
import { authApi, resolveResumeUrl } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { APPLICATION_STATUS_STYLES, getCompanyInitials, getCompanyAvatarClass } from '../utils/format';

export default function MyApplicationsPage() {
  const { user, isAuthenticated } = useAuth();
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;
    setLoading(true);
    setError('');
    authApi
      .myApplications()
      .then((data) => !cancelled && setApps(data))
      .catch((e) => !cancelled && setError(e.userMessage))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16">
        <div className="card fade-in p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
            <FileCheck2 className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-slate-900">Track Your Applications</h1>
          <p className="mt-2 text-sm text-slate-600">
            Sign in or create a candidate account to view every internship or job you have applied for and check real-time status updates.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/auth" className="btn-ghost">
              <LogIn className="h-4 w-4" /> Sign in
            </Link>
            <Link to="/auth?mode=register" className="btn">
              <UserPlus className="h-4 w-4" /> Create account
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const pendingCount = apps.filter((a) => a.status === 'PENDING' || a.status === 'REVIEWED').length;
  const acceptedCount = apps.filter((a) => a.status === 'ACCEPTED').length;

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">My Applications</h1>
          <p className="mt-1 text-sm text-slate-500">
            Signed in as <span className="font-semibold text-slate-700">{user.email}</span>
          </p>
        </div>
        <Link to="/" className="btn">Browse More Roles</Link>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="card flex items-center gap-3.5 p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
            <Briefcase className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Applied</p>
            <p className="text-2xl font-extrabold text-slate-900">{apps.length}</p>
          </div>
        </div>
        <div className="card flex items-center gap-3.5 p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
            <Hourglass className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">In Progress</p>
            <p className="text-2xl font-extrabold text-slate-900">{pendingCount}</p>
          </div>
        </div>
        <div className="card flex items-center gap-3.5 p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Accepted</p>
            <p className="text-2xl font-extrabold text-slate-900">{acceptedCount}</p>
          </div>
        </div>
      </div>

      {error && (
        <div role="alert" className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-6 space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="card h-24 animate-pulse bg-slate-100" />
          ))}
        </div>
      ) : apps.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <FileCheck2 className="mx-auto h-10 w-10 text-slate-400" />
          <h2 className="mt-3 text-lg font-bold text-slate-900">No applications yet</h2>
          <p className="mt-1 text-sm text-slate-500">
            Explore open internships and jobs and submit your first application.
          </p>
          <Link to="/" className="btn mt-5 inline-flex">Explore Opportunities</Link>
        </div>
      ) : (
        <div className="mt-6 space-y-3.5">
          {apps.map((app) => {
            const job = app.opportunityId;
            const company = job?.companyName || 'Company';
            const badgeStyle = APPLICATION_STATUS_STYLES[app.status] || 'bg-slate-100 text-slate-700 border-slate-200';
            return (
              <div key={app._id} className="card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3.5">
                  <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border text-sm font-bold ${getCompanyAvatarClass(company)}`}>
                    {getCompanyInitials(company)}
                  </div>
                  <div>
                    {job?._id ? (
                      <Link to={`/jobs/${job._id}`} className="text-base font-bold text-slate-900 hover:text-teal-700">
                        {job.title}
                      </Link>
                    ) : (
                      <p className="text-base font-bold text-slate-700">Listing removed</p>
                    )}
                    <p className="text-sm text-slate-600">{company} {job?.domain ? `· ${job.domain}` : ''}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      {job?.location && (
                        <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {job.location}</span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" /> Applied {new Date(app.appliedAt).toLocaleDateString()}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400">ID: {app._id}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={resolveResumeUrl(app.resumeLink)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-ghost !py-1.5 text-xs"
                  >
                    {app.resumeOriginalName || 'View Resume'} <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <span className={`rounded-full border px-3 py-1 text-xs font-bold ${badgeStyle}`}>
                    {app.status}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}

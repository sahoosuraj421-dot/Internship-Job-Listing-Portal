import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useParams } from 'react-router-dom';
import {
  ArrowLeft, MapPin, GraduationCap, Building2, ExternalLink, Eye, Users, Clock, Send, CheckCircle2,
} from 'lucide-react';
import { useOpportunity } from '../hooks/useOpportunities';
import ApplyDrawer from '../components/ApplyDrawer';
import { getCompanyInitials, getCompanyAvatarClass, formatRelativeDate } from '../utils/format';

export default function JobDetailsPage() {
  const { id } = useParams();
  const { data: job, loading, error } = useOpportunity(id);
  const [open, setOpen] = useState(false);
  const [appliedCountBump, setAppliedCountBump] = useState(0);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 rounded-xl px-2 py-1 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-teal-800"
      >
        <ArrowLeft className="h-4 w-4" /> Back to all opportunities
      </Link>

      {loading && (
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="card space-y-4 p-6 lg:col-span-2">
            <div className="h-12 w-12 animate-pulse rounded-xl bg-slate-200" />
            <div className="h-7 w-2/3 animate-pulse rounded bg-slate-200" />
            <div className="h-24 w-full animate-pulse rounded bg-slate-100" />
          </div>
          <div className="card h-56 animate-pulse bg-slate-100" />
        </div>
      )}

      {error && (
        <div role="alert" className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
          <p className="font-semibold">{error}</p>
          <Link to="/" className="btn-ghost mt-4 inline-flex">Return to listings</Link>
        </div>
      )}

      {job && (
        <div className="fade-in mt-6 grid gap-6 lg:grid-cols-3 lg:items-start">
          <article className="card p-6 sm:p-8 lg:col-span-2">
            <div className="flex flex-wrap items-start gap-4">
              <div
                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border text-lg font-extrabold ${getCompanyAvatarClass(job.companyName)}`}
              >
                {getCompanyInitials(job.companyName)}
              </div>
              <div className="min-w-0 flex-1">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800">
                  {job.domain}
                </span>
                <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  {job.title}
                </h1>
                <p className="mt-1 flex items-center gap-1.5 text-base font-medium text-slate-600">
                  <Building2 className="h-4 w-4 text-slate-400" /> {job.companyName}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2 border-y border-slate-100 py-4">
              <span className="tag">
                <MapPin className="h-3.5 w-3.5 text-teal-700" /> {job.location}
              </span>
              <span className="tag">
                <GraduationCap className="h-3.5 w-3.5 text-teal-700" /> {job.experience}
              </span>
              <span className="tag">
                <Clock className="h-3.5 w-3.5 text-slate-500" /> Posted {formatRelativeDate(job.createdAt)}
              </span>
              <span className="tag">
                <Eye className="h-3.5 w-3.5 text-slate-500" /> {job.metrics?.viewsCount ?? 0} views
              </span>
              <span className="tag">
                <Users className="h-3.5 w-3.5 text-slate-500" /> {(job.metrics?.applicationsCount ?? 0) + appliedCountBump} applied
              </span>
            </div>

            <section className="mt-6">
              <h2 className="text-lg font-bold text-slate-900">About this opportunity</h2>
              <div className="mt-3 max-w-prose whitespace-pre-line text-[15px] leading-relaxed text-slate-700">
                {job.description}
              </div>
            </section>
          </article>

          <aside className="card sticky top-24 p-6">
            <h2 className="text-lg font-extrabold text-slate-900">Ready to apply?</h2>
            <p className="mt-1 text-sm text-slate-500">
              Submit your profile and resume directly through the Internship &amp; Job Listing Portal in under a minute.
            </p>

            <ul className="mt-4 space-y-2 text-xs text-slate-600">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Upload PDF, DOC, or DOCX (up to 2 MB)
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Or attach a portfolio / Drive link
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Instant tracking ID &amp; email receipt
              </li>
            </ul>

            <div className="mt-6 space-y-2.5">
              <button className="btn w-full !py-3" onClick={() => setOpen(true)}>
                <Send className="h-4 w-4" /> Apply Now
              </button>
              {job.applicationLink && (
                <a
                  className="btn-ghost w-full !py-2.5"
                  href={job.applicationLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Company Careers Page <ExternalLink className="h-4 w-4" />
                </a>
              )}
            </div>
          </aside>

          {open && (
            <ApplyDrawer
              job={job}
              onClose={() => setOpen(false)}
              onApplied={() => setAppliedCountBump((n) => n + 1)}
            />
          )}
        </div>
      )}
    </main>
  );
}

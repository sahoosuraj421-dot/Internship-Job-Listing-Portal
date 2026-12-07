import { Link } from 'react-router-dom';
import { MapPin, GraduationCap, Eye, Users, ArrowRight, Clock } from 'lucide-react';
import { getCompanyInitials, getCompanyAvatarClass, formatRelativeDate } from '../utils/format';

export default function OpportunityCard({ job }) {
  const initials = getCompanyInitials(job.companyName);
  const avatarClass = getCompanyAvatarClass(job.companyName);
  const isRemote = job.location === 'Remote';

  return (
    <Link
      to={`/jobs/${job._id}`}
      className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-teal-600/60 hover:shadow-md"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border text-sm font-bold ${avatarClass}`}>
              {initials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-700">{job.companyName}</p>
              <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-teal-700">
                <span className="h-1.5 w-1.5 rounded-full bg-teal-600" />
                {job.domain}
              </p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 text-xs text-slate-400">
            <Clock className="h-3 w-3" />
            {formatRelativeDate(job.createdAt)}
          </span>
        </div>

        <h3 className="mt-4 text-lg font-bold leading-snug text-slate-900 transition group-hover:text-teal-800">
          {job.title}
        </h3>

        <div className="mt-3.5 flex flex-wrap gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium ${
              isRemote ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-700'
            }`}
          >
            <MapPin className="h-3.5 w-3.5" />
            {job.location}
          </span>
          <span className="tag">
            <GraduationCap className="h-3.5 w-3.5" />
            {job.experience}
          </span>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs text-slate-500">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <Eye className="h-3.5 w-3.5 text-slate-400" />
            {job.metrics?.viewsCount ?? 0}
          </span>
          <span className="inline-flex items-center gap-1">
            <Users className="h-3.5 w-3.5 text-slate-400" />
            {job.metrics?.applicationsCount ?? 0} applied
          </span>
        </div>
        <span className="inline-flex items-center gap-1 font-semibold text-teal-700 transition group-hover:translate-x-0.5">
          View role <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </Link>
  );
}

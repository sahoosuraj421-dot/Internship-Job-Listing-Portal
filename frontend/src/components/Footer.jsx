import { Link } from 'react-router-dom';
import { Briefcase } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-8 sm:flex-row sm:items-center">
        <div>
          <Link to="/" className="flex items-center gap-2 font-extrabold text-slate-900">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-700 text-white">
              <Briefcase className="h-3.5 w-3.5" />
            </span>
            Internship &amp; Job Listing Portal
          </Link>
          <p className="mt-1 text-xs text-slate-500">
            Internship &amp; Job Listing Portal — built with React, Express &amp; MongoDB.
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap gap-5 text-sm font-medium text-slate-600">
          <Link to="/" className="hover:text-teal-700">Browse Roles</Link>
          <Link to="/my-applications" className="hover:text-teal-700">My Applications</Link>
          <Link to="/auth" className="hover:text-teal-700">Candidate Sign In</Link>
          <Link to="/admin" className="hover:text-teal-700">Admin Panel</Link>
        </nav>
      </div>
    </footer>
  );
}

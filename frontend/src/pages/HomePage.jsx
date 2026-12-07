import { useState, useEffect, useMemo } from 'react';
import { Search, X, Sparkles, SlidersHorizontal, BriefcaseBusiness, RotateCcw } from 'lucide-react';
import useDebounce from '../hooks/useDebounce';
import { useOpportunities } from '../hooks/useOpportunities';
import OpportunityCard from '../components/OpportunityCard';
import Pagination from '../components/Pagination';

const DEFAULT_DOMAINS = [
  'Web Development',
  'AI/ML',
  'Cybersecurity',
  'Cloud/DevOps',
  'Data Science',
  'Mobile Development',
];

const QUICK_SEARCHES = ['React', 'Machine Learning', 'Remote', 'AWS', 'Security'];
const LOCATIONS = ['Remote', 'Hybrid', 'On-site'];
const EXPERIENCES = ['Fresher', '0-1 Years', '2+ Years'];

function CardSkeleton() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="h-11 w-11 animate-pulse rounded-xl bg-slate-200" />
        <div className="flex-1 space-y-2">
          <div className="h-3.5 w-24 animate-pulse rounded bg-slate-200" />
          <div className="h-3 w-20 animate-pulse rounded bg-slate-100" />
        </div>
      </div>
      <div className="mt-5 h-5 w-3/4 animate-pulse rounded bg-slate-200" />
      <div className="mt-4 flex gap-2">
        <div className="h-6 w-20 animate-pulse rounded-lg bg-slate-100" />
        <div className="h-6 w-20 animate-pulse rounded-lg bg-slate-100" />
      </div>
      <div className="mt-6 h-4 w-full animate-pulse rounded bg-slate-100" />
    </div>
  );
}

export default function HomePage() {
  const [input, setInput] = useState('');
  const [domain, setDomain] = useState('');
  const [location, setLocation] = useState('');
  const [experience, setExperience] = useState('');
  const [page, setPage] = useState(1);

  const search = useDebounce(input.trim(), 300);

  useEffect(() => {
    setPage(1);
  }, [search, domain, location, experience]);

  const { data, facets, pagination, loading, error } = useOpportunities({
    page,
    search,
    domain,
    location,
    experience,
  });

  const domainOptions = useMemo(() => {
    const merged = new Set([...DEFAULT_DOMAINS, ...(facets?.domains || [])]);
    return Array.from(merged);
  }, [facets]);

  const hasActiveFilters = Boolean(input.trim() || domain || location || experience);

  const resetFilters = () => {
    setInput('');
    setDomain('');
    setLocation('');
    setExperience('');
  };

  return (
    <main>
      <section className="relative overflow-hidden border-b border-slate-800 bg-gradient-to-br from-slate-900 via-teal-950 to-emerald-950 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-teal-500/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-10 h-64 w-64 rounded-full bg-emerald-400/10 blur-3xl"
        />

        <div className="relative mx-auto max-w-6xl px-4 py-14 sm:py-16">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-teal-400/30 bg-teal-400/10 px-3 py-1 text-xs font-semibold text-teal-200">
            <Sparkles className="h-3.5 w-3.5" />
            Curated Internships &amp; Entry-Level Tech Roles
          </div>

          <h1 className="mt-4 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-5xl sm:leading-[1.12]">
            Launch your career with the right internship.
          </h1>
          <p className="mt-3 max-w-xl text-base text-teal-100/90">
            Discover verified opportunities across web engineering, AI/ML, cybersecurity, and cloud. Upload your resume and apply in under a minute.
          </p>

          <div className="mt-7 max-w-2xl">
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute left-4 h-4 w-4 text-slate-400" />
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                aria-label="Search opportunities"
                placeholder="Search by job title, company, skill, or location…"
                className="w-full rounded-2xl border border-white/15 bg-white py-3.5 pl-11 pr-10 text-sm text-slate-900 shadow-lg placeholder:text-slate-400 focus:border-teal-400 focus:outline-none focus:ring-4 focus:ring-teal-400/20"
              />
              {input && (
                <button
                  type="button"
                  onClick={() => setInput('')}
                  aria-label="Clear search"
                  className="absolute right-3 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-teal-200/80">
              <span>Popular:</span>
              {QUICK_SEARCHES.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => setInput(term)}
                  className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 font-medium text-white transition hover:bg-white/20"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by domain">
            {['', ...domainOptions].map((d) => (
              <button
                key={d || 'all'}
                onClick={() => setDomain(d)}
                aria-pressed={domain === d}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm ${
                  domain === d
                    ? 'border-teal-700 bg-teal-700 text-white shadow-sm'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-teal-600 hover:bg-white'
                }`}
              >
                {d || 'All Domains'}
              </button>
            ))}
          </div>

          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <SlidersHorizontal className="h-3.5 w-3.5" /> Refine
              </span>
              <select
                aria-label="Filter by location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 focus:border-teal-600 focus:outline-none sm:text-sm"
              >
                <option value="">All Locations</option>
                {LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
              <select
                aria-label="Filter by experience"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 focus:border-teal-600 focus:outline-none sm:text-sm"
              >
                <option value="">All Experience</option>
                {EXPERIENCES.map((exp) => <option key={exp} value={exp}>{exp}</option>)}
              </select>
            </div>

            <div className="flex items-center gap-3">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-900"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset filters
                </button>
              )}
              <p className="text-xs font-medium text-slate-500 sm:text-sm" aria-live="polite">
                {loading ? 'Searching…' : `${pagination.total} ${pagination.total === 1 ? 'opportunity' : 'opportunities'}`}
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div role="alert" className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => <CardSkeleton key={idx} />)}
          </div>
        ) : !error && data.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
              <BriefcaseBusiness className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-slate-900">No matching opportunities found</h2>
            <p className="mt-1 text-sm text-slate-500">
              Try adjusting your search keywords or clearing your domain, location, or experience filters.
            </p>
            {hasActiveFilters && (
              <button type="button" onClick={resetFilters} className="btn mt-5">
                Clear all filters
              </button>
            )}
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.map((job) => <OpportunityCard key={job._id} job={job} />)}
          </div>
        )}

        <Pagination
          page={pagination.page}
          pages={pagination.pages}
          onChange={(p) => {
            setPage(p);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      </div>
    </main>
  );
}

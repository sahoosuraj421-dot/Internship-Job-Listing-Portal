import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Briefcase, ShieldCheck, Compass, FileCheck2, LogOut, LogIn, UserPlus, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getCompanyInitials } from '../utils/format';

const navLinkClass = ({ isActive }) =>
  `flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition ${
    isActive ? 'bg-teal-50 text-teal-800' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
  }`;

export default function Navbar() {
  const { user, isAuthenticated, logoutUser } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutUser();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-slate-900">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-emerald-700 text-white shadow-sm">
            <Briefcase className="h-4 w-4" />
          </span>
          <span>Internship &amp; Job Listing Portal</span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
          <NavLink to="/" end className={navLinkClass}>
            <Compass className="h-4 w-4" /> Explore Roles
          </NavLink>
          <NavLink to="/my-applications" className={navLinkClass}>
            <FileCheck2 className="h-4 w-4" /> My Applications
          </NavLink>
          <NavLink to="/admin" className={navLinkClass}>
            <ShieldCheck className="h-4 w-4" /> Admin Panel
          </NavLink>
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <Link
                to="/my-applications"
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-teal-700 text-xs font-bold text-white">
                  {getCompanyInitials(user.fullName)}
                </span>
                <span className="max-w-[130px] truncate">{user.fullName}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="btn-ghost !px-3 !py-2 text-slate-600"
                title="Sign out"
              >
                <LogOut className="h-4 w-4" />
                <span className="sr-only sm:not-sr-only">Sign out</span>
              </button>
            </div>
          ) : (
            <>
              <Link to="/auth" className="btn-ghost !px-3.5 !py-2">
                <LogIn className="h-4 w-4" /> Sign in
              </Link>
              <Link to="/auth?mode=register" className="btn !px-3.5 !py-2">
                <UserPlus className="h-4 w-4" /> Sign up
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="rounded-xl border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            <NavLink to="/" end className={navLinkClass} onClick={() => setMobileOpen(false)}>
              <Compass className="h-4 w-4" /> Explore Roles
            </NavLink>
            <NavLink to="/my-applications" className={navLinkClass} onClick={() => setMobileOpen(false)}>
              <FileCheck2 className="h-4 w-4" /> My Applications
            </NavLink>
            <NavLink to="/admin" className={navLinkClass} onClick={() => setMobileOpen(false)}>
              <ShieldCheck className="h-4 w-4" /> Admin Panel
            </NavLink>
          </nav>
          <div className="mt-3 border-t border-slate-100 pt-3">
            {isAuthenticated ? (
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-800">{user.fullName}</span>
                <button type="button" onClick={handleLogout} className="btn-ghost !py-1.5">
                  <LogOut className="h-4 w-4" /> Sign out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link to="/auth" className="btn-ghost" onClick={() => setMobileOpen(false)}>
                  Sign in
                </Link>
                <Link to="/auth?mode=register" className="btn" onClick={() => setMobileOpen(false)}>
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

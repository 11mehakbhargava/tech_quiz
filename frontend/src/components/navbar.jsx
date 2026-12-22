import { Link, useLocation } from 'react-router-dom';
import { LogOut, Briefcase, Terminal } from 'lucide-react';
import { useAuth } from '../context/authContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();

  const linkClass = (path) =>
    `px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition ${pathname === path
      ? 'bg-blue-500/15 text-blue-400 border border-blue-500/30'
      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
    }`;

  return (
    <header className="bg-[#060913]/95 backdrop-blur border-b border-slate-800/80 sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 font-extrabold text-base tracking-wide text-white shrink-0">
          <span className="w-8 h-8 rounded-full bg-white text-slate-950 flex items-center justify-center">
            <Terminal className="w-4 h-4" />
          </span>
          <span>TECHQUIZ</span>
        </Link>

        <nav className="flex items-center gap-1.5 overflow-x-auto">
          <Link to="/" className={linkClass('/')}>Home</Link>
          <Link to="/practice" className={linkClass('/practice')}>Practice</Link>
          <Link to="/assessments" className={linkClass('/assessments')}>Assessments</Link>
          <Link to="/resources" className={linkClass('/resources')}>Courses &amp; Notes</Link>
          <Link
            to="/jobs"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium border border-slate-700 bg-slate-900/80 text-slate-200 hover:border-emerald-500/50 whitespace-nowrap transition"
          >
            <Briefcase className="w-3.5 h-3.5 text-emerald-400" />
            <span>Jobs</span>
          </Link>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <>
              <Link to="/applications" className="hidden sm:flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-indigo-500 text-white text-xs font-bold flex items-center justify-center">
                  {user.username?.[0]?.toUpperCase() || 'M'}
                </span>
                <span className="text-xs font-semibold text-emerald-400">My Dashboard</span>
              </Link>
              <button
                onClick={logout}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200 hover:text-white border border-slate-700 hover:border-slate-500 bg-slate-900/70 px-3 py-1.5 rounded-lg transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-xs font-medium text-slate-200 hover:text-white border border-slate-700 px-3 py-1.5 rounded-lg transition"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-3.5 py-1.5 rounded-lg transition"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
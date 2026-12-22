import { Link, useLocation } from 'react-router-dom';
import { LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/authContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();

  if (!user) return null;

  const linkClass = (path) =>
    `px-3.5 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition ${
      pathname === path
        ? 'bg-blue-500/15 text-blue-400 border border-blue-500/30'
        : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
    }`;

  return (
    <header className="bg-[#060913]/95 backdrop-blur border-b border-slate-800/80 sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 font-extrabold text-base tracking-wide text-white">
          <span className="w-8 h-8 rounded-full bg-white text-slate-950 flex items-center justify-center">
            <ShieldCheck className="w-4 h-4" />
          </span>
          <span>TECHQUIZ</span>
          <span className="text-[10px] font-mono uppercase bg-slate-900 border border-slate-700 text-emerald-400 px-2 py-0.5 rounded-full">
            {user.role}
          </span>
        </Link>

        <nav className="flex items-center gap-2 overflow-x-auto">
          {user.role === 'admin' ? (
            <>
              <Link to="/" className={linkClass('/')}>
                Analytics
              </Link>
              <Link to="/categories" className={linkClass('/categories')}>
                Categories
              </Link>
              <Link to="/quizzes" className={linkClass('/quizzes')}>
                Quizzes &amp; CSV
              </Link>
              <Link to="/resources" className={linkClass('/resources')}>
                Courses &amp; Notes
              </Link>
            </>
          ) : (
            <>
              <Link to="/" className={linkClass('/')}>
                My Jobs
              </Link>
              <Link to="/candidates" className={linkClass('/candidates')}>
                Candidates
              </Link>
            </>
          )}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:flex items-center gap-2">
            <span className="w-7 h-7 rounded-full bg-indigo-500 text-white text-xs font-bold flex items-center justify-center">
              {user.username?.[0]?.toUpperCase() || 'A'}
            </span>
            <span className="text-xs font-semibold text-emerald-400">{user.username}</span>
          </div>
          <button
            onClick={logout}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200 hover:text-white border border-slate-700 hover:border-slate-500 bg-slate-900/70 px-3 py-1.5 rounded-lg transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}

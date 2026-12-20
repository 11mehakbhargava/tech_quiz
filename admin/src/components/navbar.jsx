import { Link, useLocation } from 'react-router-dom';
import { ShieldCheck, LogOut, BarChart3, FolderKanban, FileSpreadsheet, Briefcase, Users } from 'lucide-react';
import { useAuth } from '../context/authContext';

export default function Navbar() {
    const { user, logout } = useAuth();
    const { pathname } = useLocation();

    if (!user) return null;

    const linkClass = (path) =>
        `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition ${pathname === path
            ? 'bg-indigo-50 text-indigo-700'
            : 'text-slate-600 hover:bg-slate-100'
        }`;

    return (
        <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
            <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
                <Link to="/" className="flex items-center gap-2 font-bold text-lg text-indigo-600">
                    <ShieldCheck className="w-6 h-6" />
                    <span>TECHQUIZ {user.role === 'admin' ? 'Admin' : 'Recruiter'}</span>
                </Link>

                <nav className="flex items-center gap-1 overflow-x-auto">
                    {user.role === 'admin' ? (
                        <>
                            <Link to="/" className={linkClass('/')}>
                                <BarChart3 className="w-4 h-4" />
                                Analytics
                            </Link>
                            <Link to="/categories" className={linkClass('/categories')}>
                                <FolderKanban className="w-4 h-4" />
                                Categories
                            </Link>
                            <Link to="/quizzes" className={linkClass('/quizzes')}>
                                <FileSpreadsheet className="w-4 h-4" />
                                Quizzes & CSV
                            </Link>
                        </>
                    ) : (
                        <>
                            <Link to="/" className={linkClass('/')}>
                                <Briefcase className="w-4 h-4" />
                                My Jobs
                            </Link>
                            <Link to="/candidates" className={linkClass('/candidates')}>
                                <Users className="w-4 h-4" />
                                Candidates
                            </Link>
                        </>
                    )}
                </nav>

                <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-semibold uppercase px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 hidden sm:inline">
                        {user.role} · {user.username}
                    </span>
                    <button
                        onClick={logout}
                        className="flex items-center gap-1 text-sm text-slate-600 hover:text-red-600 px-2.5 py-1.5 rounded-lg hover:bg-red-50 transition cursor-pointer"
                    >
                        <LogOut className="w-4 h-4" />
                        Logout
                    </button>
                </div>
            </div>
        </header>
    );
}
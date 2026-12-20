import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/authContext';

export default function LoginPage() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');
        setSubmitting(true);
        try {
            await login(email, password);
            navigate('/');
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    }

    async function handleDemo(demoEmail, demoPass) {
        setError('');
        setSubmitting(true);
        try {
            await login(demoEmail, demoPass);
            navigate('/');
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center px-4 bg-slate-50">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
                <div className="flex items-center gap-2 text-indigo-600 font-bold text-xl mb-2">
                    <ShieldCheck className="w-7 h-7" />
                    <span>Admin & Recruiter Portal</span>
                </div>
                <p className="text-sm text-slate-500 mb-6">
                    Manage assessments, bulk CSV imports, job cutoffs, and candidate shortlisting.
                </p>

                {error && (
                    <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="admin@techquiz.com"
                            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                        <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium transition disabled:opacity-60 cursor-pointer"
                    >
                        {submitting ? 'Signing in...' : 'Sign In'}
                    </button>
                </form>

                <div className="mt-3 grid grid-cols-2 gap-2">
                    <button
                        type="button"
                        onClick={() => handleDemo('admin@techquiz.com', 'Admin@123')}
                        disabled={submitting}
                        className="py-2 rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-medium text-xs transition cursor-pointer"
                    >
                        Demo Admin
                    </button>
                    <button
                        type="button"
                        onClick={() => handleDemo('hr.tcs@techquiz.com', 'Recruiter@123')}
                        disabled={submitting}
                        className="py-2 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-medium text-xs transition cursor-pointer"
                    >
                        Demo Recruiter (TCS)
                    </button>
                </div>

                <p className="mt-6 text-center text-sm text-slate-600">
                    New corporate recruiter?{' '}
                    <Link to="/register" className="text-indigo-600 font-medium hover:underline">
                        Register company account
                    </Link>
                </p>
            </div>
        </div>
    );
}
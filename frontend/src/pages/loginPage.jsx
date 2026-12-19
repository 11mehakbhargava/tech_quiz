import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';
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

    async function handleDemoLogin() {
        setError('');
        setSubmitting(true);
        try {
            await login('mehak@techquiz.com', 'Student@123');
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
                    <GraduationCap className="w-7 h-7" />
                    <span>TECHQUIZ Student Portal</span>
                </div>
                <p className="text-sm text-slate-500 mb-6">
                    Sign in to take technical assessments and unlock job recommendations.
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
                            placeholder="mehak@techquiz.com"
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

                <button
                    type="button"
                    onClick={handleDemoLogin}
                    disabled={submitting}
                    className="mt-3 w-full py-2.5 rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-medium text-sm transition cursor-pointer"
                >
                    Quick Demo Login (Mehak)
                </button>

                <p className="mt-6 text-center text-sm text-slate-600">
                    New student?{' '}
                    <Link to="/register" className="text-indigo-600 font-medium hover:underline">
                        Create an account
                    </Link>
                </p>
            </div>
        </div>
    );
}
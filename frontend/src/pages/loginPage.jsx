import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Terminal, ArrowRight } from 'lucide-react';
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
    <div className="min-h-screen bg-[#060913] text-white flex flex-col justify-between px-4 py-8">
      {/* Top Bar */}
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2.5 font-extrabold text-base tracking-wide">
          <span className="w-8 h-8 rounded-full bg-white text-slate-950 flex items-center justify-center">
            <Terminal className="w-4 h-4" />
          </span>
          <span>TECHQUIZ</span>
        </div>
        <span className="text-xs font-mono text-emerald-400 border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 rounded-full">
          @student.portal
        </span>
      </div>

      {/* Main Hero + Login Card */}
      <div className="max-w-5xl w-full mx-auto my-8 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        {/* Left Hero matching syntaxerrorr.com */}
        <div className="space-y-6">
          <span className="inline-block text-xs font-mono text-emerald-400 border border-emerald-500/30 bg-[#0e1525] px-3.5 py-1 rounded-full">
            @techquiz.platform
          </span>

          <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight tracking-tight">
            Prove Your <span className="text-emerald-400">Skills</span>,<br />
            Unlock Your <span className="text-amber-400">Future</span>
          </h1>

          <p className="text-slate-400 text-sm sm:text-base leading-relaxed max-w-md">
            Your go-to platform for timed technical assessments, verified skill badges, and automated job recommendations.
          </p>

          {/* Code Snippet Card */}
          <div className="bg-[#0e1525] border border-slate-800 rounded-xl p-5 font-mono text-xs sm:text-sm text-emerald-400 leading-relaxed shadow-lg">
            <div>const candidate = {'{'}</div>
            <div className="pl-5">skills: [&quot;React&quot;, &quot;Node&quot;, &quot;Python&quot;],</div>
            <div className="pl-5">verifiedBadge: score &gt;= 80,</div>
            <div className="pl-5">platform: &quot;TECHQUIZ&quot;</div>
            <div>{'}'};</div>
          </div>
        </div>

        {/* Right Dark Sign-in Card */}
        <div className="bg-[#0e1525] border border-slate-800 rounded-2xl p-8 shadow-xl">
          <h2 className="text-xl font-bold text-white">Student Sign In</h2>
          <p className="text-xs text-slate-400 mt-1 mb-6">
            Access your assessments, badges, and matched corporate jobs.
          </p>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="mehak@techquiz.com"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#060913] border border-slate-700 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#060913] border border-slate-700 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition disabled:opacity-60 cursor-pointer"
            >
              <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <button
            type="button"
            onClick={handleDemoLogin}
            disabled={submitting}
            className="mt-3 w-full py-2.5 rounded-lg border border-slate-700 bg-[#060913] hover:border-emerald-500/60 text-slate-200 font-medium text-sm transition cursor-pointer"
          >
            Quick Demo Login (Mehak) →
          </button>

          <p className="mt-6 text-center text-xs text-slate-400">
            New student?{' '}
            <Link to="/register" className="text-emerald-400 font-semibold hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>

      <div className="max-w-5xl w-full mx-auto text-center text-xs text-slate-500">
        © 2026 TECHQUIZ · Built for Verified Skill Assessment &amp; Hiring
      </div>
    </div>
  );
}

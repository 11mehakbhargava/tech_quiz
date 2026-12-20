import { useEffect, useState } from 'react';
import { apiRequest } from '../api/client';

export default function AdminAnalyticsPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/api/admin/analytics')
      .then(setStats)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="max-w-6xl mx-auto px-4 py-16 text-center text-slate-400">Loading analytics...</div>;
  if (error) return <div className="max-w-6xl mx-auto px-4 py-16 text-center text-rose-400">{error}</div>;

  const cards = [
    {
      label: 'Total Users',
      value: stats.users.total,
      sub: `${stats.users.students} Students · ${stats.users.recruiters} Recruiters · ${stats.users.admins} Admin`,
    },
    {
      label: 'Published Quizzes',
      value: `${stats.quizzes.published}/${stats.quizzes.total}`,
      sub: `Across ${stats.categories} tech categories`,
    },
    {
      label: 'Verified Badge Rate',
      value: `${stats.attempts.badge_rate_percentage}%`,
      sub: `${stats.attempts.badge_awarded_count} badges in ${stats.attempts.total_results} attempts`,
    },
    {
      label: 'Active Jobs',
      value: `${stats.jobs.active}/${stats.jobs.total}`,
      sub: `${stats.applications.applied} Applied · ${stats.applications.shortlisted} Shortlisted`,
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-emerald-400">Platform Analytics</h1>
        <p className="text-sm text-slate-400 mt-1">
          Live overview of assessments, verified skill badges, and recruitment activity.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="bg-[#0e1525] rounded-xl border border-slate-800 p-6">
            <div className="text-3xl font-extrabold text-emerald-400 tabular-nums">{c.value}</div>
            <div className="text-sm font-bold text-white mt-2">{c.label}</div>
            <div className="text-xs text-slate-400 mt-1">{c.sub}</div>
          </div>
        ))}
      </div>

      <div className="bg-[#0e1525] rounded-xl border border-slate-800 p-6">
        <h2 className="text-lg font-bold text-white mb-4">Category Breakdown</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-3 pr-4">Category</th>
                <th className="py-3 px-4">Quizzes</th>
                <th className="py-3 pl-4">Jobs</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {stats.category_breakdown.map((row) => (
                <tr key={row._id}>
                  <td className="py-3 pr-4 font-semibold text-white">{row.name}</td>
                  <td className="py-3 px-4 text-emerald-400 font-mono">{row.quiz_count}</td>
                  <td className="py-3 pl-4 text-blue-400 font-mono">{row.job_count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Users, BookOpen, Award, Briefcase } from 'lucide-react';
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

    if (loading) return <div className="max-w-6xl mx-auto px-4 py-16 text-center text-slate-500">Loading analytics...</div>;
    if (error) return <div className="max-w-6xl mx-auto px-4 py-16 text-center text-red-600">{error}</div>;

    const cards = [
        {
            label: 'Total Users',
            value: stats.users.total,
            sub: `${stats.users.students} Students · ${stats.users.recruiters} Recruiters · ${stats.users.admins} Admin`,
            icon: Users,
            color: 'text-indigo-600 bg-indigo-50',
        },
        {
            label: 'Published Quizzes',
            value: `${stats.quizzes.published}/${stats.quizzes.total}`,
            sub: `Across ${stats.categories} tech categories`,
            icon: BookOpen,
            color: 'text-blue-600 bg-blue-50',
        },
        {
            label: 'Verified Badge Rate',
            value: `${stats.attempts.badge_rate_percentage}%`,
            sub: `${stats.attempts.badge_awarded_count} badges in ${stats.attempts.total_results} attempts`,
            icon: Award,
            color: 'text-emerald-600 bg-emerald-50',
        },
        {
            label: 'Active Jobs',
            value: `${stats.jobs.active}/${stats.jobs.total}`,
            sub: `${stats.applications.applied} Applied · ${stats.applications.shortlisted} Shortlisted`,
            icon: Briefcase,
            color: 'text-amber-600 bg-amber-50',
        },
    ];

    return (
        <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-slate-900">Admin Platform Analytics</h1>
                <p className="text-sm text-slate-500 mt-1">
                    Live overview of assessments, verified skill badges, and recruitment activity.
                </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {cards.map((c) => {
                    const Icon = c.icon;
                    return (
                        <div key={c.label} className="bg-white rounded-2xl border border-slate-200 p-5">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${c.color}`}>
                                <Icon className="w-5 h-5" />
                            </div>
                            <div className="text-2xl font-extrabold text-slate-900">{c.value}</div>
                            <div className="text-sm font-semibold text-slate-700 mt-0.5">{c.label}</div>
                            <div className="text-xs text-slate-500 mt-1">{c.sub}</div>
                        </div>
                    );
                })}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <h2 className="text-lg font-bold text-slate-900 mb-4">Category Breakdown</h2>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs uppercase text-slate-500 border-b border-slate-200">
                            <tr>
                                <th className="py-3 pr-4">Category</th>
                                <th className="py-3 px-4">Quizzes</th>
                                <th className="py-3 pl-4">Jobs</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {stats.category_breakdown.map((row) => (
                                <tr key={row._id}>
                                    <td className="py-3 pr-4 font-medium text-slate-900">{row.name}</td>
                                    <td className="py-3 px-4 text-slate-600">{row.quiz_count}</td>
                                    <td className="py-3 pl-4 text-slate-600">{row.job_count}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
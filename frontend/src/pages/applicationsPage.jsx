import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Award, FileText } from 'lucide-react';
import { apiRequest } from '../api/client';

const STATUS_BADGES = {
    recommended: 'bg-slate-100 text-slate-700',
    applied: 'bg-blue-50 text-blue-700',
    shortlisted: 'bg-emerald-50 text-emerald-700',
    rejected: 'bg-rose-50 text-rose-700',
};

export default function ApplicationsPage() {
    const [recommendations, setRecommendations] = useState([]);
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            apiRequest('/api/recommendations/my'),
            apiRequest('/api/results/my'),
        ])
            .then(([recData, resData]) => {
                setRecommendations(recData.recommendations || []);
                setResults(resData.results || []);
            })
            .finally(() => setLoading(false));
    }, []);

    async function handleApply(recId) {
        try {
            const data = await apiRequest(`/api/recommendations/${recId}/apply`, { method: 'POST' });
            setRecommendations((prev) =>
                prev.map((r) => (r._id === recId ? { ...r, status: data.recommendation.status } : r))
            );
        } catch (err) {
            alert(err.message);
        }
    }

    if (loading) {
        return <div className="max-w-6xl mx-auto px-4 py-16 text-center text-slate-500">Loading...</div>;
    }

    return (
        <div className="max-w-6xl mx-auto px-4 py-8 space-y-10">
            <section>
                <div className="flex items-center gap-2 mb-4">
                    <Briefcase className="w-5 h-5 text-indigo-600" />
                    <h1 className="text-2xl font-bold text-slate-900">Job Recommendations & Applications</h1>
                </div>

                {recommendations.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500 text-sm">
                        Complete a quiz and clear a job cutoff to see personalized recommendations here.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {recommendations.map((rec) => (
                            <div key={rec._id} className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-4">
                                <div>
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <h2 className="font-bold text-slate-900">{rec.job?.title}</h2>
                                            <p className="text-sm text-slate-600">
                                                {rec.job?.company_name} · {rec.job?.location}
                                            </p>
                                        </div>
                                        <span className={`text-xs font-semibold uppercase px-3 py-1 rounded-full ${STATUS_BADGES[rec.status] || ''}`}>
                                            {rec.status}
                                        </span>
                                    </div>
                                    <p className="text-xs text-slate-500 mt-2">
                                        Category: {rec.job?.category?.name} · Cutoff: {rec.job?.min_cutoff_score}% · Match: {rec.match_score}%
                                    </p>
                                    {rec.recruiter_note && (
                                        <div className="mt-2 text-xs text-indigo-700 bg-indigo-50 px-3 py-1.5 rounded-lg">
                                            Recruiter Note: {rec.recruiter_note}
                                        </div>
                                    )}
                                </div>

                                {rec.status === 'recommended' && (
                                    <button
                                        onClick={() => handleApply(rec._id)}
                                        className="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium cursor-pointer"
                                    >
                                        One-Click Apply
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </section>

            <section>
                <div className="flex items-center gap-2 mb-4">
                    <FileText className="w-5 h-5 text-indigo-600" />
                    <h2 className="text-xl font-bold text-slate-900">Past Quiz Attempts</h2>
                </div>

                {results.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500 text-sm">
                        No completed assessments yet.
                    </div>
                ) : (
                    <div className="space-y-3">
                        {results.map((r) => (
                            <div
                                key={r._id}
                                className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                            >
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="font-bold text-slate-900">{r.quiz?.title}</span>
                                        {r.badge_awarded && (
                                            <span className="inline-flex items-center gap-1 text-xs font-semibold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">
                                                <Award className="w-3.5 h-3.5" />
                                                Verified Badge
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-xs text-slate-500 mt-1">
                                        Score: {r.score}% · Completed: {new Date(r.completed_at).toLocaleString()}
                                    </p>
                                </div>

                                <Link
                                    to={`/results/${r._id}`}
                                    className="px-4 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-sm font-medium text-slate-700 text-center"
                                >
                                    View Detailed Review
                                </Link>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
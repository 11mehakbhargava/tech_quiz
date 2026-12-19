import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Award, CheckCircle2, XCircle, Briefcase, ArrowLeft } from 'lucide-react';
import { apiRequest } from '../api/client';

const STATUS_BADGES = {
    recommended: 'bg-slate-100 text-slate-700',
    applied: 'bg-blue-50 text-blue-700',
    shortlisted: 'bg-emerald-50 text-emerald-700',
    rejected: 'bg-rose-50 text-rose-700',
};

export default function ResultDetailPage() {
    const { id } = useParams();
    const [result, setResult] = useState(null);
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [applyingId, setApplyingId] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        Promise.all([
            apiRequest(`/api/results/${id}`),
            apiRequest('/api/recommendations/my'),
        ])
            .then(([resData, recData]) => {
                setResult(resData.result);
                setRecommendations(recData.recommendations || []);
            })
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, [id]);

    async function handleApply(recId) {
        setApplyingId(recId);
        try {
            const data = await apiRequest(`/api/recommendations/${recId}/apply`, {
                method: 'POST',
            });
            setRecommendations((prev) =>
                prev.map((r) => (r._id === recId ? { ...r, status: data.recommendation.status } : r))
            );
        } catch (err) {
            alert(err.message);
        } finally {
            setApplyingId('');
        }
    }

    if (loading) {
        return <div className="max-w-5xl mx-auto px-4 py-16 text-center text-slate-500">Loading result...</div>;
    }

    if (error || !result) {
        return <div className="max-w-5xl mx-auto px-4 py-16 text-center text-red-600">{error || 'Result not found'}</div>;
    }

    const matchedForQuiz = recommendations.filter(
        (r) => r.result?._id === result._id || r.job?.category?._id === result.quiz?.category?._id
    );

    return (
        <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
            <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-indigo-600 hover:underline">
                <ArrowLeft className="w-4 h-4" />
                Back to Quizzes
            </Link>

            {/* Score & Badge Banner */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                <div>
                    <span className="text-xs font-semibold uppercase text-indigo-600">
                        {result.quiz?.category?.name} · {result.quiz?.difficulty}
                    </span>
                    <h1 className="text-2xl font-bold text-slate-900 mt-1">{result.quiz?.title}</h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Correct: {result.correct_count}/{result.total_questions} · Points: {result.earned_points}/
                        {result.total_points} · Time: {Math.floor(result.time_spent_seconds / 60)}m{' '}
                        {result.time_spent_seconds % 60}s
                    </p>
                </div>

                <div className="flex items-center gap-4">
                    <div className="text-center px-6 py-4 rounded-2xl bg-slate-50 border border-slate-200">
                        <div className="text-3xl font-extrabold text-slate-900">{result.score}%</div>
                        <div className="text-xs text-slate-500">Final Score</div>
                    </div>

                    {result.badge_awarded ? (
                        <div className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800">
                            <Award className="w-6 h-6 text-emerald-600" />
                            <div>
                                <div className="text-sm font-bold">Verified Skill Badge</div>
                                <div className="text-xs">Score ≥ 80% achieved</div>
                            </div>
                        </div>
                    ) : (
                        <div className="px-4 py-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                            <div className="font-bold text-sm">Skill-Gap Feedback</div>
                            Review weak topics below. Next attempt unlocks after cooldown.
                        </div>
                    )}
                </div>
            </div>

            {/* Topic-Wise Skill-Gap Breakdown */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <h2 className="text-lg font-bold text-slate-900 mb-4">Topic-Wise Skill Breakdown</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {result.topic_breakdown?.map((t) => (
                        <div key={t.topic} className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                            <div className="flex justify-between text-sm font-semibold mb-1.5">
                                <span>{t.topic}</span>
                                <span>
                                    {t.correct}/{t.total} ({t.percentage}%)
                                </span>
                            </div>
                            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                                <div
                                    className={`h-full rounded-full ${t.percentage >= 80 ? 'bg-emerald-500' : t.percentage >= 50 ? 'bg-amber-500' : 'bg-rose-500'
                                        }`}
                                    style={{ width: `${t.percentage}%` }}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Matched Job Recommendations */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <div className="flex items-center gap-2 mb-4">
                    <Briefcase className="w-5 h-5 text-indigo-600" />
                    <h2 className="text-lg font-bold text-slate-900">Recommended Jobs for Your Score</h2>
                </div>

                {matchedForQuiz.length === 0 ? (
                    <p className="text-sm text-slate-500">
                        No active jobs matched this cutoff score yet. Check back in Results & Jobs later!
                    </p>
                ) : (
                    <div className="space-y-3">
                        {matchedForQuiz.map((rec) => (
                            <div
                                key={rec._id}
                                className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                            >
                                <div>
                                    <div className="font-bold text-slate-900">{rec.job?.title}</div>
                                    <div className="text-sm text-slate-600">
                                        {rec.job?.company_name} · {rec.job?.location} · {rec.job?.experience_level}
                                    </div>
                                    <div className="text-xs text-slate-500 mt-1">
                                        Cutoff: {rec.job?.min_cutoff_score}% · Match Score: {rec.match_score}%
                                    </div>
                                    {rec.recruiter_note && (
                                        <div className="mt-1.5 text-xs text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-md inline-block">
                                            Recruiter Note: {rec.recruiter_note}
                                        </div>
                                    )}
                                </div>

                                <div className="flex items-center gap-3">
                                    <span
                                        className={`text-xs font-semibold uppercase px-3 py-1 rounded-full ${STATUS_BADGES[rec.status] || ''
                                            }`}
                                    >
                                        {rec.status}
                                    </span>
                                    {rec.status === 'recommended' && (
                                        <button
                                            onClick={() => handleApply(rec._id)}
                                            disabled={applyingId === rec._id}
                                            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium cursor-pointer"
                                        >
                                            {applyingId === rec._id ? 'Applying...' : 'One-Click Apply'}
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Question Review */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <h2 className="text-lg font-bold text-slate-900 mb-4">Question-by-Question Review</h2>
                <div className="space-y-4">
                    {result.answers_summary?.map((item, idx) => (
                        <div key={idx} className="p-4 rounded-xl border border-slate-200">
                            <div className="flex items-start justify-between gap-3">
                                <p className="font-medium text-slate-900 text-sm">
                                    {idx + 1}. {item.content}
                                </p>
                                {item.is_correct ? (
                                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                                ) : (
                                    <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
                                )}
                            </div>
                            <div className="mt-2 text-xs space-y-1">
                                <p className="text-slate-600">
                                    Your Answer:{' '}
                                    <span className={item.is_correct ? 'text-emerald-700 font-semibold' : 'text-rose-600 font-semibold'}>
                                        {item.selected_option_text || 'Not Answered'}
                                    </span>
                                </p>
                                {!item.is_correct && (
                                    <p className="text-emerald-700">
                                        Correct Answer: <span className="font-semibold">{item.correct_option_text}</span>
                                    </p>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
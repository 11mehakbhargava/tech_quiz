import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Award, CheckCircle2, XCircle, Briefcase, ArrowLeft, Printer } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/authContext';

const STATUS_BADGES = {
  recommended: 'bg-slate-800 text-slate-300 border border-slate-700',
  applied: 'bg-blue-500/15 text-blue-400 border border-blue-500/30',
  shortlisted: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
  rejected: 'bg-rose-500/15 text-rose-400 border border-rose-500/30',
};

export default function ResultDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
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
    return <div className="max-w-5xl mx-auto px-4 py-16 text-center text-slate-400">Loading result...</div>;
  }

  if (error || !result) {
    return <div className="max-w-5xl mx-auto px-4 py-16 text-center text-rose-400">{error || 'Result not found'}</div>;
  }

  const matchedForQuiz = recommendations.filter(
    (r) => r.result?._id === result._id || r.job?.category?._id === result.quiz?.category?._id
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      {/* Printable Certificate (visible only when printing / saving PDF) */}
      {result.badge_awarded && (
        <div className="hidden print:block print-certificate border-4 border-slate-900 rounded-xl p-10 bg-white text-slate-900 my-4">
          <div className="border border-slate-300 rounded-lg p-8 text-center space-y-6">
            <div className="text-xs font-mono uppercase tracking-[0.25em] text-emerald-700 font-bold">
              TECHQUIZ · Verified Skill Credential
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">
              Certificate of Technical Proficiency
            </h1>
            <p className="text-sm text-slate-600">This is to certify that</p>
            <div className="text-2xl font-bold text-slate-950 underline decoration-emerald-500 underline-offset-8">
              {user?.username || 'Candidate'}
            </div>
            <p className="text-sm text-slate-700 max-w-lg mx-auto leading-relaxed">
              has successfully passed the{' '}
              <span className="font-bold text-slate-950">{result.quiz?.title}</span>{' '}
              ({result.quiz?.category?.name} · {result.quiz?.difficulty}) assessment with a
              server-verified score of{' '}
              <span className="font-bold text-emerald-700">{result.score}%</span>.
            </p>
            <div className="pt-6 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 font-mono">
              <span>Date: {new Date(result.completed_at).toLocaleDateString()}</span>
              <span>Certificate ID: TQ-{result._id.slice(-8).toUpperCase()}</span>
              <span>Verified Badge (≥ 80%)</span>
            </div>
          </div>
        </div>
      )}

      <div className="no-print space-y-8">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-emerald-400 hover:underline">
          <ArrowLeft className="w-4 h-4" />
          Back to Assessments
        </Link>

        {/* Score & Badge Banner */}
        <div className="bg-[#0e1525] rounded-xl border border-slate-800 p-6 md:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <span className="text-xs font-semibold uppercase text-blue-400">
              {result.quiz?.category?.name} · {result.quiz?.difficulty}
            </span>
            <h1 className="text-2xl font-bold text-white mt-1">{result.quiz?.title}</h1>
            <p className="text-sm text-slate-400 mt-1">
              Correct: {result.correct_count}/{result.total_questions} · Points: {result.earned_points}/
              {result.total_points} · Time: {Math.floor(result.time_spent_seconds / 60)}m{' '}
              {result.time_spent_seconds % 60}s
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="text-center px-6 py-4 rounded-xl bg-[#060913] border border-slate-800">
              <div className="text-3xl font-extrabold text-emerald-400 tabular-nums">{result.score}%</div>
              <div className="text-xs text-slate-400">Final Score</div>
            </div>

            {result.badge_awarded ? (
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
                  <Award className="w-6 h-6 text-emerald-400" />
                  <div>
                    <div className="text-sm font-bold">Verified Skill Badge</div>
                    <div className="text-xs text-emerald-400/80">Score ≥ 80% achieved</div>
                  </div>
                </div>
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print / Save PDF Certificate
                </button>
              </div>
            ) : (
              <div className="px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
                <div className="font-bold text-sm">Skill-Gap Feedback</div>
                Review weak topics below and practice again anytime.
              </div>
            )}
          </div>
        </div>

      {/* Topic-Wise Skill-Gap Breakdown */}
      <div className="bg-[#0e1525] rounded-xl border border-slate-800 p-6">
        <h2 className="text-lg font-bold text-white mb-4">Topic-Wise Skill Breakdown</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {result.topic_breakdown?.map((t) => (
            <div key={t.topic} className="p-4 rounded-xl bg-[#060913] border border-slate-800">
              <div className="flex justify-between text-sm font-semibold text-slate-200 mb-2">
                <span>{t.topic}</span>
                <span className="text-emerald-400">
                  {t.correct}/{t.total} ({t.percentage}%)
                </span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    t.percentage >= 80 ? 'bg-emerald-500' : t.percentage >= 50 ? 'bg-amber-400' : 'bg-rose-500'
                  }`}
                  style={{ width: `${t.percentage}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Matched Job Recommendations */}
      <div className="bg-[#0e1525] rounded-xl border border-slate-800 p-6">
        <div className="flex items-center gap-2 mb-4">
          <Briefcase className="w-5 h-5 text-emerald-400" />
          <h2 className="text-lg font-bold text-white">Recommended Jobs for Your Score</h2>
        </div>

        {matchedForQuiz.length === 0 ? (
          <p className="text-sm text-slate-400">
            No active jobs matched this cutoff score yet. Check back in Jobs &amp; Results later!
          </p>
        ) : (
          <div className="space-y-3">
            {matchedForQuiz.map((rec) => (
              <div
                key={rec._id}
                className="p-4 rounded-xl bg-[#060913] border border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
              >
                <div>
                  <div className="font-bold text-white">{rec.job?.title}</div>
                  <div className="text-sm text-slate-400">
                    {rec.job?.company_name} · {rec.job?.location} · {rec.job?.experience_level}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    Cutoff: {rec.job?.min_cutoff_score}% · Match Score: <span className="text-emerald-400">{rec.match_score}%</span>
                  </div>
                  {rec.recruiter_note && (
                    <div className="mt-2 text-xs text-blue-300 bg-blue-500/10 border border-blue-500/30 px-2.5 py-1 rounded inline-block">
                      Recruiter Note: {rec.recruiter_note}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <span className={`text-xs font-semibold uppercase px-3 py-1 rounded-full ${STATUS_BADGES[rec.status] || ''}`}>
                    {rec.status}
                  </span>
                  {rec.status === 'recommended' && (
                    <button
                      onClick={() => handleApply(rec._id)}
                      disabled={applyingId === rec._id}
                      className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold cursor-pointer"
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
      <div className="bg-[#0e1525] rounded-xl border border-slate-800 p-6">
        <h2 className="text-lg font-bold text-white mb-4">Question-by-Question Review</h2>
        <div className="space-y-4">
          {result.answers_summary?.map((item, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-[#060913] border border-slate-800">
              <div className="flex items-start justify-between gap-3">
                <p className="font-medium text-white text-sm">
                  {idx + 1}. {item.content}
                </p>
                {item.is_correct ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                )}
              </div>
              <div className="mt-2 text-xs space-y-1">
                <p className="text-slate-400">
                  Your Answer:{' '}
                  <span className={item.is_correct ? 'text-emerald-400 font-semibold' : 'text-rose-400 font-semibold'}>
                    {item.selected_option_text || 'Not Answered'}
                  </span>
                </p>
                {!item.is_correct && (
                  <p className="text-emerald-400">
                    Correct Answer: <span className="font-semibold">{item.correct_option_text}</span>
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
      </div>
    </div>
  );
}

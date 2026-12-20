import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Award, FileText } from 'lucide-react';
import { apiRequest } from '../api/client';

const STATUS_BADGES = {
  recommended: 'bg-slate-800 text-slate-300 border border-slate-700',
  applied: 'bg-blue-500/15 text-blue-400 border border-blue-500/30',
  shortlisted: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
  rejected: 'bg-rose-500/15 text-rose-400 border border-rose-500/30',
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
    return <div className="max-w-6xl mx-auto px-4 py-16 text-center text-slate-400">Loading...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <section>
        <div className="flex items-center gap-2 mb-5">
          <Briefcase className="w-5 h-5 text-emerald-400" />
          <h1 className="text-2xl font-bold text-white">Job Recommendations &amp; Applications</h1>
        </div>

        {recommendations.length === 0 ? (
          <div className="bg-[#0e1525] rounded-xl border border-slate-800 p-8 text-center text-slate-400 text-sm">
            Complete an assessment and clear a job cutoff to see personalized recommendations here.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recommendations.map((rec) => (
              <div key={rec._id} className="bg-[#0e1525] rounded-xl border border-slate-800 p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-bold text-white">{rec.job?.title}</h2>
                      <p className="text-sm text-slate-400">
                        {rec.job?.company_name} · {rec.job?.location}
                      </p>
                    </div>
                    <span className={`text-xs font-semibold uppercase px-3 py-1 rounded-full ${STATUS_BADGES[rec.status] || ''}`}>
                      {rec.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-2">
                    Domain: {rec.job?.category?.name} · Cutoff: {rec.job?.min_cutoff_score}% · Match:{' '}
                    <span className="text-emerald-400">{rec.match_score}%</span>
                  </p>
                  {rec.recruiter_note && (
                    <div className="mt-2.5 text-xs text-blue-300 bg-blue-500/10 border border-blue-500/30 px-3 py-1.5 rounded-lg">
                      Recruiter Note: {rec.recruiter_note}
                    </div>
                  )}
                </div>

                {rec.status === 'recommended' && (
                  <button
                    onClick={() => handleApply(rec._id)}
                    className="w-full py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-bold cursor-pointer"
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
        <div className="flex items-center gap-2 mb-5">
          <FileText className="w-5 h-5 text-emerald-400" />
          <h2 className="text-xl font-bold text-white">Past Quiz Attempts</h2>
        </div>

        {results.length === 0 ? (
          <div className="bg-[#0e1525] rounded-xl border border-slate-800 p-8 text-center text-slate-400 text-sm">
            No completed assessments yet.
          </div>
        ) : (
          <div className="space-y-3">
            {results.map((r) => (
              <div
                key={r._id}
                className="bg-[#0e1525] rounded-xl border border-slate-800 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">{r.quiz?.title}</span>
                    {r.badge_awarded && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                        <Award className="w-3.5 h-3.5" />
                        Verified Badge
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Score: <span className="text-emerald-400 font-semibold">{r.score}%</span> · Completed:{' '}
                    {new Date(r.completed_at).toLocaleString()}
                  </p>
                </div>

                <Link
                  to={`/results/${r._id}`}
                  className="px-4 py-2 rounded-lg border border-slate-700 hover:border-emerald-500/50 text-xs font-semibold text-slate-200 text-center"
                >
                  View Detailed Review →
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

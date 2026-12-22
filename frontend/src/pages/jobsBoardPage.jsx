import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, MapPin } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/authContext';

export default function JobsBoardPage() {
    const { user } = useAuth();
    const [jobs, setJobs] = useState([]);
    const [recMap, setRecMap] = useState(new Map());
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const requests = [apiRequest('/api/jobs')];
        if (user?.role === 'student') {
            requests.push(apiRequest('/api/recommendations/my'));
        }

        Promise.all(requests)
            .then(([jobData, recData]) => {
                setJobs(jobData.jobs || []);
                if (recData?.recommendations) {
                    setRecMap(new Map(recData.recommendations.map((r) => [r.job?._id, r])));
                }
            })
            .finally(() => setLoading(false));
    }, [user]);

    async function handleApply(recId, jobId) {
        try {
            const data = await apiRequest(`/api/recommendations/${recId}/apply`, { method: 'POST' });
            setRecMap((prev) => {
                const next = new Map(prev);
                const existing = next.get(jobId);
                next.set(jobId, { ...existing, status: data.recommendation.status });
                return next;
            });
        } catch (err) {
            alert(err.message);
        }
    }

    return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
            <div className="text-center space-y-2">
                <h1 className="text-3xl sm:text-4xl font-extrabold text-emerald-400">
                    Tech Job Openings
                </h1>
                <p className="text-sm text-slate-400 max-w-xl mx-auto">
                    Clear the minimum assessment score for a domain to unlock instant One-Click Applications.
                </p>
            </div>

            {loading ? (
                <div className="text-center py-16 text-sm text-slate-400">Loading jobs...</div>
            ) : jobs.length === 0 ? (
                <div className="text-center py-16 bg-[#0e1525] rounded-xl border border-slate-800 text-sm text-slate-400">
                    No active jobs posted right now.
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {jobs.map((job) => {
                        const rec = recMap.get(job._id);

                        return (
                            <div
                                key={job._id}
                                className="bg-[#0e1525] border border-slate-800 hover:border-emerald-500/50 rounded-xl p-6 flex flex-col justify-between gap-4 transition"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2 mb-2">
                                        <span className="text-xs font-semibold text-blue-400">{job.category?.name}</span>
                                        <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 rounded">
                                            Min Score: {job.min_cutoff_score}%
                                        </span>
                                    </div>

                                    <h2 className="text-lg font-bold text-white">{job.title}</h2>
                                    <p className="text-sm text-slate-300 mt-0.5 flex items-center gap-2">
                                        <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                                        <span>{job.company_name}</span>
                                        <span>·</span>
                                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                                        <span>{job.location}</span>
                                    </p>
                                    <p className="text-xs text-slate-400 mt-2">Experience: {job.experience_level}</p>
                                </div>

                                <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
                                    {rec ? (
                                        rec.status === 'recommended' ? (
                                            <button
                                                onClick={() => handleApply(rec._id, job._id)}
                                                className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold cursor-pointer"
                                            >
                                                Eligible · One-Click Apply
                                            </button>
                                        ) : (
                                            <span className="text-xs font-bold uppercase text-blue-400">
                                                Status: {rec.status}
                                            </span>
                                        )
                                    ) : (
                                        <Link
                                            to="/assessments"
                                            className="text-xs font-semibold text-amber-400 hover:text-amber-300"
                                        >
                                            Pass {job.category?.name} Assessment ({job.min_cutoff_score}%+) to Unlock →
                                        </Link>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
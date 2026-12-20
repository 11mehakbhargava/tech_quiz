import { useEffect, useState } from 'react';
import { Award, CheckCircle2, XCircle } from 'lucide-react';
import { apiRequest } from '../api/client';

export default function RecruiterCandidatesPage() {
    const [applied, setApplied] = useState([]);
    const [talentPool, setTalentPool] = useState([]);
    const [notes, setNotes] = useState({});
    const [tab, setTab] = useState('applied');
    const [loading, setLoading] = useState(true);

    async function loadCandidates() {
        const data = await apiRequest('/api/recruiter/candidates');
        setApplied(data.applied_candidates || []);
        setTalentPool(data.verified_talent_pool || []);
    }

    useEffect(() => {
        loadCandidates().finally(() => setLoading(false));
    }, []);

    async function handleStatus(recId, status) {
        try {
            await apiRequest(`/api/recommendations/${recId}/status`, {
                method: 'PATCH',
                body: JSON.stringify({
                    status,
                    recruiter_note: notes[recId] || '',
                }),
            });
            await loadCandidates();
        } catch (err) {
            alert(err.message);
        }
    }

    if (loading) {
        return <div className="max-w-6xl mx-auto px-4 py-16 text-center text-slate-500">Loading candidates...</div>;
    }

    return (
        <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <h1 className="text-2xl font-bold text-slate-900">Candidates & Verified Talent</h1>
                <div className="flex gap-2">
                    <button
                        onClick={() => setTab('applied')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium cursor-pointer ${tab === 'applied' ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-300 text-slate-700'
                            }`}
                    >
                        Applied Candidates ({applied.length})
                    </button>
                    <button
                        onClick={() => setTab('pool')}
                        className={`px-4 py-2 rounded-lg text-sm font-medium cursor-pointer ${tab === 'pool' ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-300 text-slate-700'
                            }`}
                    >
                        Verified Badge Pool ({talentPool.length})
                    </button>
                </div>
            </div>

            {tab === 'applied' ? (
                applied.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
                        No candidates have applied to your jobs yet.
                    </div>
                ) : (
                    <div className="space-y-4">
                        {applied.map((rec) => (
                            <div key={rec._id} className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="font-bold text-slate-900">{rec.user?.username}</span>
                                        <span className="text-xs text-slate-500">({rec.user?.email})</span>
                                        {rec.result?.badge_awarded && (
                                            <span className="inline-flex items-center gap-1 text-xs font-semibold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">
                                                <Award className="w-3.5 h-3.5" />
                                                Verified Badge
                                            </span>
                                        )}
                                    </div>
                                    <div className="text-sm text-slate-600 mt-1">
                                        Applied for <span className="font-semibold">{rec.job?.title}</span> · Score: {rec.result?.score}% ({rec.result?.quiz?.difficulty})
                                    </div>
                                    <div className="text-xs mt-1">
                                        Current Status: <span className="font-bold uppercase text-indigo-600">{rec.status}</span>
                                    </div>
                                </div>

                                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                                    <input
                                        type="text"
                                        value={notes[rec._id] ?? rec.recruiter_note ?? ''}
                                        onChange={(e) => setNotes((prev) => ({ ...prev, [rec._id]: e.target.value }))}
                                        placeholder="Optional note (e.g. Interview Mon 11 AM)"
                                        className="px-3 py-1.5 rounded-lg border border-slate-300 text-sm"
                                    />
                                    <button
                                        onClick={() => handleStatus(rec._id, 'shortlisted')}
                                        className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
                                    >
                                        <CheckCircle2 className="w-4 h-4" />
                                        Shortlist
                                    </button>
                                    <button
                                        onClick={() => handleStatus(rec._id, 'rejected')}
                                        className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
                                    >
                                        <XCircle className="w-4 h-4" />
                                        Reject
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {talentPool.map((item) => (
                        <div key={item._id} className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between">
                            <div>
                                <div className="font-bold text-slate-900">{item.user?.username}</div>
                                <div className="text-xs text-slate-500">{item.user?.email}</div>
                                <div className="text-sm text-slate-700 mt-2">
                                    {item.quiz?.category?.name} · {item.quiz?.title} ({item.quiz?.difficulty})
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-xl font-extrabold text-emerald-600">{item.score}%</div>
                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                                    <Award className="w-3.5 h-3.5" />
                                    Badge
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
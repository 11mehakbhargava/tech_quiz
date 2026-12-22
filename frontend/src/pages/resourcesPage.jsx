import { useEffect, useState } from 'react';
import { apiRequest } from '../api/client';

const TYPE_STYLES = {
    course: 'text-blue-400 bg-blue-500/10 border-blue-500/30',
    notes: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
    roadmap: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
};

export default function ResourcesPage() {
    const [resources, setResources] = useState([]);
    const [categories, setCategories] = useState([]);
    const [typeFilter, setTypeFilter] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        apiRequest('/api/categories')
            .then((d) => setCategories(d.categories || []))
            .catch(() => { });
    }, []);

    useEffect(() => {
        setLoading(true);
        const params = new URLSearchParams();
        if (typeFilter) params.set('type', typeFilter);
        if (categoryFilter) params.set('category', categoryFilter);
        const q = params.toString() ? `?${params.toString()}` : '';

        apiRequest(`/api/resources${q}`)
            .then((d) => setResources(d.resources || []))
            .finally(() => setLoading(false));
    }, [typeFilter, categoryFilter]);

    return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
            <div className="text-center space-y-2">
                <h1 className="text-3xl sm:text-4xl font-extrabold text-emerald-400">
                    Courses, Notes &amp; Roadmaps
                </h1>
                <p className="text-sm text-slate-400 max-w-xl mx-auto">
                    Structured learning guides, concise revision notes, and career roadmaps to prepare before assessments.
                </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div className="flex flex-wrap gap-2">
                    {[
                        { label: 'All', val: '' },
                        { label: 'Courses', val: 'course' },
                        { label: 'Notes', val: 'notes' },
                        { label: 'Roadmaps', val: 'roadmap' },
                    ].map((item) => (
                        <button
                            key={item.label}
                            onClick={() => setTypeFilter(item.val)}
                            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${typeFilter === item.val
                                    ? 'bg-emerald-500 text-slate-950'
                                    : 'bg-[#0e1525] border border-slate-700 text-slate-300 hover:border-slate-500'
                                }`}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>

                <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="px-3.5 py-2 rounded-lg bg-[#0e1525] border border-slate-700 text-xs font-medium text-slate-200 focus:outline-none focus:border-emerald-500"
                >
                    <option value="">All Domains</option>
                    {categories.map((c) => (
                        <option key={c._id} value={c._id}>
                            {c.name}
                        </option>
                    ))}
                </select>
            </div>

            {loading ? (
                <div className="text-center py-16 text-sm text-slate-400">Loading resources...</div>
            ) : resources.length === 0 ? (
                <div className="text-center py-16 bg-[#0e1525] rounded-xl border border-slate-800 text-sm text-slate-400">
                    No resources found for this filter.
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {resources.map((res) => (
                        <div
                            key={res._id}
                            className="bg-[#0e1525] border border-slate-800 hover:border-emerald-500/50 rounded-xl p-6 flex flex-col justify-between transition"
                        >
                            <div>
                                <div className="flex items-center justify-between gap-2 mb-3">
                                    <span className="text-xs font-semibold text-blue-400">
                                        {res.category?.name || 'Tech'}
                                    </span>
                                    <span
                                        className={`text-[11px] font-semibold uppercase px-2.5 py-0.5 rounded border ${TYPE_STYLES[res.type] || ''
                                            }`}
                                    >
                                        {res.type}
                                    </span>
                                </div>

                                <h2 className="text-lg font-bold text-white mb-2">{res.title}</h2>
                                {res.description && (
                                    <p className="text-xs text-slate-400 leading-relaxed mb-4">{res.description}</p>
                                )}

                                {res.topics?.length > 0 && (
                                    <ul className="space-y-1.5 text-xs text-slate-300 mb-4">
                                        {res.topics.map((t) => (
                                            <li key={t} className="flex items-center gap-2">
                                                <span className="text-emerald-400">▸</span>
                                                <span>{t}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>

                            {res.url && (
                                <div className="mt-4 pt-4 border-t border-slate-800/80">
                                    <a
                                        href={res.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-xs font-semibold text-emerald-400 hover:text-emerald-300"
                                    >
                                        Open Resource →
                                    </a>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
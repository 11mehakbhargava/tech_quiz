import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { apiRequest } from '../api/client';

export default function ResourcesAdminPage() {
    const [resources, setResources] = useState([]);
    const [categories, setCategories] = useState([]);
    const [title, setTitle] = useState('');
    const [type, setType] = useState('course');
    const [category, setCategory] = useState('');
    const [topics, setTopics] = useState('');
    const [description, setDescription] = useState('');
    const [url, setUrl] = useState('');
    const [error, setError] = useState('');

    async function loadAll() {
        const [rData, cData] = await Promise.all([
            apiRequest('/api/resources'),
            apiRequest('/api/categories'),
        ]);
        setResources(rData.resources || []);
        setCategories(cData.categories || []);
        if (cData.categories?.length && !category) {
            setCategory(cData.categories[0]._id);
        }
    }

    useEffect(() => {
        loadAll().catch((err) => setError(err.message));
    }, []);

    async function handleCreate(e) {
        e.preventDefault();
        setError('');
        try {
            await apiRequest('/api/resources', {
                method: 'POST',
                body: JSON.stringify({ title, type, category, topics, description, url }),
            });
            setTitle('');
            setTopics('');
            setDescription('');
            setUrl('');
            await loadAll();
        } catch (err) {
            setError(err.message);
        }
    }

    async function handleDelete(id) {
        await apiRequest(`/api/resources/${id}`, { method: 'DELETE' });
        await loadAll();
    }

    const inputCls =
        'px-3 py-2 rounded-lg bg-[#060913] border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500';

    return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
            <h1 className="text-3xl font-extrabold text-emerald-400">
                Courses, Notes &amp; Roadmaps
            </h1>

            {error && (
                <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm">
                    {error}
                </div>
            )}

            <form
                onSubmit={handleCreate}
                className="bg-[#0e1525] rounded-xl border border-slate-800 p-6 grid grid-cols-1 md:grid-cols-3 gap-4"
            >
                <input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Title (e.g. React Hooks Notes)"
                    className={inputCls}
                />
                <select value={type} onChange={(e) => setType(e.target.value)} className={inputCls}>
                    <option value="course">Course</option>
                    <option value="notes">Notes</option>
                    <option value="roadmap">Roadmap</option>
                </select>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls}>
                    {categories.map((c) => (
                        <option key={c._id} value={c._id}>
                            {c.name}
                        </option>
                    ))}
                </select>
                <input
                    value={topics}
                    onChange={(e) => setTopics(e.target.value)}
                    placeholder="Topics (comma separated)"
                    className={inputCls}
                />
                <input
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="Reference URL (optional)"
                    className={inputCls}
                />
                <input
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Short description"
                    className={inputCls}
                />
                <div className="md:col-span-3 flex justify-end">
                    <button
                        type="submit"
                        className="px-5 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                        <Plus className="w-4 h-4" />
                        Add Resource
                    </button>
                </div>
            </form>

            <div className="bg-[#0e1525] rounded-xl border border-slate-800 divide-y divide-slate-800">
                {resources.map((res) => (
                    <div key={res._id} className="p-5 flex items-center justify-between gap-4">
                        <div>
                            <div className="font-bold text-white">
                                {res.title}{' '}
                                <span className="text-xs font-mono uppercase text-emerald-400 ml-2">
                                    [{res.type}]
                                </span>
                            </div>
                            <div className="text-xs text-slate-400 mt-1">
                                {res.category?.name} · {res.topics?.join(', ')}
                            </div>
                        </div>
                        <button
                            onClick={() => handleDelete(res._id)}
                            className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
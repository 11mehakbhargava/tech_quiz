import { useEffect, useState } from 'react';
import { Trash2, Plus } from 'lucide-react';
import { apiRequest } from '../api/client';

export default function CategoriesPage() {
    const [categories, setCategories] = useState([]);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [error, setError] = useState('');

    async function load() {
        const data = await apiRequest('/api/categories');
        setCategories(data.categories || []);
    }

    useEffect(() => {
        load().catch((err) => setError(err.message));
    }, []);

    async function handleCreate(e) {
        e.preventDefault();
        setError('');
        try {
            await apiRequest('/api/categories', {
                method: 'POST',
                body: JSON.stringify({ name, description }),
            });
            setName('');
            setDescription('');
            await load();
        } catch (err) {
            setError(err.message);
        }
    }

    async function handleDelete(id) {
        setError('');
        try {
            await apiRequest(`/api/categories/${id}`, { method: 'DELETE' });
            await load();
        } catch (err) {
            setError(err.message);
        }
    }

    return (
        <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
            <h1 className="text-2xl font-bold text-slate-900">Tech Categories</h1>

            {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                    {error}
                </div>
            )}

            <form onSubmit={handleCreate} className="bg-white rounded-2xl border border-slate-200 p-6 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Category Name</label>
                    <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. TypeScript"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                    <input
                        type="text"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Optional description"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    />
                </div>
                <button
                    type="submit"
                    className="py-2.5 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm flex items-center justify-center gap-1.5 cursor-pointer"
                >
                    <Plus className="w-4 h-4" />
                    Add Category
                </button>
            </form>

            <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
                {categories.map((cat) => (
                    <div key={cat._id} className="p-4 flex items-center justify-between gap-4">
                        <div>
                            <div className="font-semibold text-slate-900">{cat.name}</div>
                            {cat.description && <div className="text-xs text-slate-500">{cat.description}</div>}
                        </div>
                        <button
                            onClick={() => handleDelete(cat._id)}
                            className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                            title="Delete category"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
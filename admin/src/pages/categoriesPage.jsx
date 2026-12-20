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
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <h1 className="text-3xl font-extrabold text-emerald-400">Tech Categories</h1>

      {error && (
        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleCreate} className="bg-[#0e1525] rounded-xl border border-slate-800 p-6 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">Category Name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. TypeScript"
            className="w-full px-3 py-2 rounded-lg bg-[#060913] border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">Description</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional description"
            className="w-full px-3 py-2 rounded-lg bg-[#060913] border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
          />
        </div>
        <button
          type="submit"
          className="py-2.5 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Category
        </button>
      </form>

      <div className="bg-[#0e1525] rounded-xl border border-slate-800 divide-y divide-slate-800">
        {categories.map((cat) => (
          <div key={cat._id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <div className="font-semibold text-white">{cat.name}</div>
              {cat.description && <div className="text-xs text-slate-400">{cat.description}</div>}
            </div>
            <button
              onClick={() => handleDelete(cat._id)}
              className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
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

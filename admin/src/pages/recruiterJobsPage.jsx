import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { apiRequest } from '../api/client';

export default function RecruiterJobsPage() {
    const [jobs, setJobs] = useState([]);
    const [categories, setCategories] = useState([]);
    const [title, setTitle] = useState('');
    const [companyName, setCompanyName] = useState('');
    const [category, setCategory] = useState('');
    const [minCutoff, setMinCutoff] = useState(75);
    const [experience, setExperience] = useState('Fresher (0-1 yr)');
    const [location, setLocation] = useState('Indore');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    async function loadAll() {
        const [jData, cData] = await Promise.all([
            apiRequest('/api/jobs'),
            apiRequest('/api/categories'),
        ]);
        setJobs(jData.jobs || []);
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
        setMessage('');
        try {
            const data = await apiRequest('/api/jobs', {
                method: 'POST',
                body: JSON.stringify({
                    title,
                    company_name: companyName,
                    category,
                    min_cutoff_score: Number(minCutoff),
                    experience_level: experience,
                    location,
                }),
            });
            setMessage(
                `Job posted! Automatically matched ${data.backfilled_count} existing qualified student(s).`
            );
            setTitle('');
            setCompanyName('');
            await loadAll();
        } catch (err) {
            setError(err.message);
        }
    }

    async function toggleActive(job) {
        await apiRequest(`/api/jobs/${job._id}`, {
            method: 'PATCH',
            body: JSON.stringify({ is_active: !job.is_active }),
        });
        await loadAll();
    }

    return (
        <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-slate-900">Recruiter Job Postings</h1>
                <p className="text-sm text-slate-500 mt-1">
                    Set a minimum quiz cutoff score—qualified candidates are matched automatically.
                </p>
            </div>

            {message && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">{message}</div>}
            {error && <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>}

            <form onSubmit={handleCreate} className="bg-white rounded-2xl border border-slate-200 p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Job Title (e.g. React Developer)" className="px-3 py-2 rounded-lg border border-slate-300" />
                <input required value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Company Name" className="px-3 py-2 rounded-lg border border-slate-300" />
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-300">
                    {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
                <input type="number" min={0} max={100} required value={minCutoff} onChange={(e) => setMinCutoff(e.target.value)} placeholder="Min Cutoff %" className="px-3 py-2 rounded-lg border border-slate-300" />
                <input required value={experience} onChange={(e) => setExperience(e.target.value)} placeholder="Experience Level" className="px-3 py-2 rounded-lg border border-slate-300" />
                <input required value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Location" className="px-3 py-2 rounded-lg border border-slate-300" />

                <div className="md:col-span-3 flex justify-end">
                    <button type="submit" className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium flex items-center gap-1.5 cursor-pointer">
                        <Plus className="w-4 h-4" />
                        Post Job Vacancy
                    </button>
                </div>
            </form>

            <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
                {jobs.length === 0 ? (
                    <div className="p-8 text-center text-sm text-slate-500">No jobs posted yet.</div>
                ) : (
                    jobs.map((job) => (
                        <div key={job._id} className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <div>
                                <div className="font-bold text-slate-900">
                                    {job.title} <span className="text-slate-500 font-normal">at {job.company_name}</span>
                                </div>
                                <div className="text-xs text-slate-500 mt-1">
                                    {job.category?.name} · Cutoff ≥ {job.min_cutoff_score}% · {job.experience_level} · {job.location}
                                </div>
                            </div>
                            <button
                                onClick={() => toggleActive(job)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${job.is_active
                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                        : 'bg-slate-100 text-slate-600'
                                    }`}
                            >
                                {job.is_active ? 'Active' : 'Paused'}
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
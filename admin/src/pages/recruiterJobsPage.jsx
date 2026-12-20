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

  const inputCls = 'px-3 py-2 rounded-lg bg-[#060913] border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-emerald-400">Recruiter Job Postings</h1>
        <p className="text-sm text-slate-400 mt-1">
          Set a minimum quiz cutoff score—qualified candidates are matched automatically.
        </p>
      </div>

      {message && <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm">{message}</div>}
      {error && <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm">{error}</div>}

      <form onSubmit={handleCreate} className="bg-[#0e1525] rounded-xl border border-slate-800 p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Job Title (e.g. React Developer)" className={inputCls} />
        <input required value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Company Name" className={inputCls} />
        <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls}>
          {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        <input type="number" min={0} max={100} required value={minCutoff} onChange={(e) => setMinCutoff(e.target.value)} placeholder="Min Cutoff %" className={inputCls} />
        <input required value={experience} onChange={(e) => setExperience(e.target.value)} placeholder="Experience Level" className={inputCls} />
        <input required value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Location" className={inputCls} />

        <div className="md:col-span-3 flex justify-end">
          <button type="submit" className="px-5 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-bold flex items-center gap-1.5 cursor-pointer">
            <Plus className="w-4 h-4" />
            Post Job Vacancy
          </button>
        </div>
      </form>

      <div className="bg-[#0e1525] rounded-xl border border-slate-800 divide-y divide-slate-800">
        {jobs.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-400">No jobs posted yet.</div>
        ) : (
          jobs.map((job) => (
            <div key={job._id} className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <div className="font-bold text-white">
                  {job.title} <span className="text-slate-400 font-normal">at {job.company_name}</span>
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  {job.category?.name} · Cutoff ≥ <span className="text-emerald-400">{job.min_cutoff_score}%</span> · {job.experience_level} · {job.location}
                </div>
              </div>
              <button
                onClick={() => toggleActive(job)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  job.is_active
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                    : 'bg-slate-800 text-slate-400 border border-slate-700'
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

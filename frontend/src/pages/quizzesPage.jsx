import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, Lock } from 'lucide-react';
import { apiRequest } from '../api/client';

const DIFFICULTY_STYLES = {
  Basic: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
  Intermediate: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
  Advanced: 'text-rose-400 bg-rose-500/10 border-rose-500/30',
};

export default function QuizzesPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/api/categories')
      .then((data) => setCategories(data.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (selectedCategory) params.set('category', selectedCategory);
    if (selectedDifficulty) params.set('difficulty', selectedDifficulty);
    const query = params.toString() ? `?${params.toString()}` : '';

    apiRequest(`/api/quizzes${query}`)
      .then((data) => setQuizzes(data.quizzes || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [selectedCategory, selectedDifficulty]);

  const unlockedCount = quizzes.filter((q) => !q.cooldown_status?.is_locked).length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      {/* Centered Section Heading matching syntaxerrorr.com */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-emerald-400">
          What We Assess
        </h1>
        <p className="text-sm text-slate-400 max-w-xl mx-auto">
          Verify your coding knowledge, earn a Verified Skill Badge at 80%+, and unlock matched corporate jobs.
        </p>
      </div>

      {/* 4 Stat Cards matching syntaxerrorr.com */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#0e1525] border border-slate-800 rounded-xl p-6 text-center">
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400 tabular-nums">
            {quizzes.length}
          </div>
          <div className="text-xs text-slate-400 mt-1">Available Quizzes</div>
        </div>
        <div className="bg-[#0e1525] border border-slate-800 rounded-xl p-6 text-center">
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400 tabular-nums">
            {unlockedCount}
          </div>
          <div className="text-xs text-slate-400 mt-1">Ready to Attempt</div>
        </div>
        <div className="bg-[#0e1525] border border-slate-800 rounded-xl p-6 text-center">
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400 tabular-nums">
            {categories.length}
          </div>
          <div className="text-xs text-slate-400 mt-1">Tech Domains</div>
        </div>
        <div className="bg-[#0e1525] border border-slate-800 rounded-xl p-6 text-center">
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400 tabular-nums">
            80%+
          </div>
          <div className="text-xs text-slate-400 mt-1">Verified Badge Cutoff</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <h2 className="text-lg font-bold text-white">Active Assessments</h2>
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3.5 py-2 rounded-lg bg-[#0e1525] border border-slate-700 text-xs font-medium text-slate-200 focus:outline-none focus:border-emerald-500"
          >
            <option value="">All Domains</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            value={selectedDifficulty}
            onChange={(e) => setSelectedDifficulty(e.target.value)}
            className="px-3.5 py-2 rounded-lg bg-[#0e1525] border border-slate-700 text-xs font-medium text-slate-200 focus:outline-none focus:border-emerald-500"
          >
            <option value="">All Levels</option>
            <option value="Basic">Basic</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-16 text-sm text-slate-400">Loading assessments...</div>
      ) : quizzes.length === 0 ? (
        <div className="text-center py-16 bg-[#0e1525] rounded-xl border border-slate-800 text-sm text-slate-400">
          No assessments match your current filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {quizzes.map((quiz) => {
            const locked = quiz.cooldown_status?.is_locked;
            const eligibleDate = quiz.cooldown_status?.next_eligible_at
              ? new Date(quiz.cooldown_status.next_eligible_at).toLocaleDateString()
              : '';

            return (
              <div
                key={quiz._id}
                className="bg-[#0e1525] rounded-xl border border-slate-800 hover:border-emerald-500/50 p-6 flex flex-col justify-between transition"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-semibold text-blue-400">
                      {quiz.category?.name || 'Tech'}
                    </span>
                    <span
                      className={`text-[11px] font-medium px-2.5 py-0.5 rounded border ${
                        DIFFICULTY_STYLES[quiz.difficulty] || ''
                      }`}
                    >
                      {quiz.difficulty}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white mb-3">{quiz.title}</h3>

                  <ul className="space-y-1.5 text-xs text-slate-300 mb-4">
                    <li className="flex items-center gap-2">
                      <span className="text-emerald-400">▸</span>
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{quiz.time_limit} minutes timed test</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-emerald-400">▸</span>
                      <span>{quiz.question_count} questions (server-verified)</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-emerald-400">▸</span>
                      <span>{quiz.cooldown_days === 365 ? '1 Year' : '6 Months'} re-test cooldown</span>
                    </li>
                  </ul>

                  {locked && (
                    <div className="p-3 rounded-lg bg-[#060913] border border-slate-800 text-xs text-slate-300 space-y-1">
                      <div className="flex items-center gap-1.5 font-semibold text-amber-400">
                        <Lock className="w-3.5 h-3.5" />
                        Cooldown Active · Score {quiz.cooldown_status.last_score}%
                      </div>
                      <p className="text-slate-400">Eligible again on {eligibleDate}</p>
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-slate-800/80">
                  {locked ? (
                    <span className="text-xs font-medium text-slate-500">
                      Locked until {eligibleDate}
                    </span>
                  ) : (
                    <button
                      onClick={() => navigate(`/quiz/${quiz._id}`)}
                      className="text-sm font-semibold text-emerald-400 hover:text-emerald-300 transition cursor-pointer"
                    >
                      Start Assessment →
                    </button>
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

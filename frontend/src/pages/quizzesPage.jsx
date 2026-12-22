import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock } from 'lucide-react';
import { apiRequest } from '../api/client';

const DIFFICULTY_STYLES = {
  Basic: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
  Intermediate: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
  Advanced: 'text-rose-400 bg-rose-500/10 border-rose-500/30',
};

export default function QuizzesPage({ mode = 'assessment' }) {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const isPractice = mode === 'practice';

  useEffect(() => {
    apiRequest('/api/categories')
      .then((data) => setCategories(data.categories || []))
      .catch(() => { });
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    params.set('mode', mode);
    if (selectedCategory) params.set('category', selectedCategory);
    if (selectedDifficulty) params.set('difficulty', selectedDifficulty);

    apiRequest(`/api/quizzes?${params.toString()}`)
      .then((data) => setQuizzes(data.quizzes || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [mode, selectedCategory, selectedDifficulty]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-emerald-400">
          {isPractice ? 'Practice Sessions' : 'Official Assessments'}
        </h1>
        <p className="text-sm text-slate-400 max-w-xl mx-auto">
          {isPractice
            ? 'Sharpen your fundamentals with unlimited practice quizzes and instant answer reviews.'
            : 'Score 80%+ to earn a Verified Skill Badge and unlock cutoff-matched corporate job offers.'}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <h2 className="text-lg font-bold text-white">
          {isPractice ? 'Available Practice Sets' : 'Available Assessments'} ({quizzes.length})
        </h2>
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
        <div className="text-center py-16 text-sm text-slate-400">Loading...</div>
      ) : quizzes.length === 0 ? (
        <div className="text-center py-16 bg-[#0e1525] rounded-xl border border-slate-800 text-sm text-slate-400">
          No {isPractice ? 'practice sessions' : 'assessments'} found for this filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {quizzes.map((quiz) => (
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
                    className={`text-[11px] font-medium px-2.5 py-0.5 rounded border ${DIFFICULTY_STYLES[quiz.difficulty] || ''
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
                    <span>{quiz.time_limit} minutes</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-emerald-400">▸</span>
                    <span>{quiz.question_count} questions</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-emerald-400">▸</span>
                    <span>
                      {isPractice ? 'Unlimited practice · No job lock' : 'Awards Verified Badge (80%+)'}
                    </span>
                  </li>
                </ul>

                {quiz.cooldown_status?.last_score !== null && quiz.cooldown_status?.last_score !== undefined && (
                  <div className="text-xs text-slate-400 mb-2">
                    Last Score: <span className="text-emerald-400 font-semibold">{quiz.cooldown_status.last_score}%</span>
                  </div>
                )}
              </div>

              <div className="mt-4 pt-4 border-t border-slate-800/80">
                <button
                  onClick={() => navigate(`/quiz/${quiz._id}`)}
                  className="text-sm font-semibold text-emerald-400 hover:text-emerald-300 transition cursor-pointer"
                >
                  {isPractice ? 'Start Practice →' : 'Start Assessment →'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
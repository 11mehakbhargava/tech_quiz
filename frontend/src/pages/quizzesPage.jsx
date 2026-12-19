import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, Lock, Play, Award, Filter } from 'lucide-react';
import { apiRequest } from '../api/client';

const DIFFICULTY_STYLES = {
    Basic: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Intermediate: 'bg-amber-50 text-amber-700 border-amber-200',
    Advanced: 'bg-rose-50 text-rose-700 border-rose-200',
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
            .catch(() => { });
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

    return (
        <div className="max-w-6xl mx-auto px-4 py-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Technical Assessments</h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Score 80%+ to earn a Verified Skill Badge and unlock matching job offers.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-1.5 text-sm text-slate-500">
                        <Filter className="w-4 h-4" />
                        <span>Filter:</span>
                    </div>
                    <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                    >
                        <option value="">All Categories</option>
                        {categories.map((cat) => (
                            <option key={cat._id} value={cat._id}>
                                {cat.name}
                            </option>
                        ))}
                    </select>

                    <select
                        value={selectedDifficulty}
                        onChange={(e) => setSelectedDifficulty(e.target.value)}
                        className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                    >
                        <option value="">All Levels</option>
                        <option value="Basic">Basic</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                    </select>
                </div>
            </div>

            {error && (
                <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                    {error}
                </div>
            )}

            {loading ? (
                <div className="text-center py-16 text-slate-500">Loading quizzes...</div>
            ) : quizzes.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 text-slate-500">
                    No quizzes match your current filters.
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {quizzes.map((quiz) => {
                        const locked = quiz.cooldown_status?.is_locked;
                        const eligibleDate = quiz.cooldown_status?.next_eligible_at
                            ? new Date(quiz.cooldown_status.next_eligible_at).toLocaleDateString()
                            : '';

                        return (
                            <div
                                key={quiz._id}
                                className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between shadow-xs hover:shadow-md transition"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2 mb-3">
                                        <span className="text-xs font-semibold uppercase tracking-wide text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-md">
                                            {quiz.category?.name || 'Tech'}
                                        </span>
                                        <span
                                            className={`text-xs font-medium px-2.5 py-1 rounded-md border ${DIFFICULTY_STYLES[quiz.difficulty] || ''
                                                }`}
                                        >
                                            {quiz.difficulty}
                                        </span>
                                    </div>

                                    <h2 className="text-lg font-bold text-slate-900 mb-2">{quiz.title}</h2>

                                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 mb-4">
                                        <span className="flex items-center gap-1">
                                            <Clock className="w-3.5 h-3.5" />
                                            {quiz.time_limit} mins
                                        </span>
                                        <span>{quiz.question_count} Questions</span>
                                        <span>
                                            Cooldown: {quiz.cooldown_days === 365 ? '1 Year' : '6 Months'}
                                        </span>
                                    </div>

                                    {locked && (
                                        <div className="mb-4 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
                                            <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                                                <Lock className="w-3.5 h-3.5 text-amber-600" />
                                                Cooldown Active
                                            </div>
                                            <p>Last Score: {quiz.cooldown_status.last_score}%</p>
                                            <p>Next eligible: {eligibleDate}</p>
                                        </div>
                                    )}
                                </div>

                                {locked ? (
                                    <button
                                        disabled
                                        className="w-full py-2.5 rounded-xl bg-slate-100 text-slate-400 font-medium text-sm flex items-center justify-center gap-1.5 cursor-not-allowed"
                                    >
                                        <Award className="w-4 h-4" />
                                        Attempt Locked
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => navigate(`/quiz/${quiz._id}`)}
                                        className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm flex items-center justify-center gap-1.5 transition cursor-pointer"
                                    >
                                        <Play className="w-4 h-4" />
                                        Start Assessment
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
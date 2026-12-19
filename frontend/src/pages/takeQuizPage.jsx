import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { apiRequest } from '../api/client';

function formatSeconds(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function TakeQuizPage() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [quiz, setQuiz] = useState(null);
    const [attempt, setAttempt] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [answers, setAnswers] = useState({});
    const [secondsLeft, setSecondsLeft] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const submittedRef = useRef(false);

    useEffect(() => {
        apiRequest(`/api/quizzes/${id}/start`, { method: 'POST' })
            .then((data) => {
                setQuiz(data.quiz);
                setAttempt(data.attempt);
                setQuestions(data.questions || []);
                const diff = Math.max(
                    0,
                    Math.floor((new Date(data.attempt.expires_at).getTime() - Date.now()) / 1000)
                );
                setSecondsLeft(diff);
            })
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, [id]);

    const handleSubmit = useCallback(async () => {
        if (submittedRef.current || !attempt) return;
        submittedRef.current = true;
        setSubmitting(true);

        try {
            const payloadAnswers = Object.entries(answers).map(([question_id, selected_option_id]) => ({
                question_id,
                selected_option_id,
            }));

            const data = await apiRequest(`/api/quizzes/${id}/submit`, {
                method: 'POST',
                body: JSON.stringify({
                    attempt_id: attempt.id,
                    answers: payloadAnswers,
                }),
            });

            navigate(`/results/${data.result._id}`, { replace: true });
        } catch (err) {
            submittedRef.current = false;
            setSubmitting(false);
            setError(err.message);
        }
    }, [answers, attempt, id, navigate]);

    useEffect(() => {
        if (secondsLeft === null) return;
        if (secondsLeft <= 0) {
            handleSubmit();
            return;
        }
        const timer = setInterval(() => {
            setSecondsLeft((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(timer);
    }, [secondsLeft, handleSubmit]);

    if (loading) {
        return <div className="max-w-3xl mx-auto px-4 py-16 text-center text-slate-500">Starting quiz...</div>;
    }

    if (error) {
        return (
            <div className="max-w-2xl mx-auto px-4 py-16">
                <div className="bg-white rounded-2xl border border-red-200 p-6 text-center">
                    <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-3" />
                    <p className="text-red-700 font-medium mb-4">{error}</p>
                    <button
                        onClick={() => navigate('/')}
                        className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm cursor-pointer"
                    >
                        Back to Quizzes
                    </button>
                </div>
            </div>
        );
    }

    const answeredCount = Object.keys(answers).length;

    return (
        <div className="max-w-3xl mx-auto px-4 py-8">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 mb-6 sticky top-20 z-10 flex items-center justify-between shadow-xs">
                <div>
                    <h1 className="text-lg font-bold text-slate-900">{quiz?.title}</h1>
                    <p className="text-xs text-slate-500">
                        Answered {answeredCount} of {questions.length}
                    </p>
                </div>
                <div
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl font-mono font-bold text-base ${secondsLeft <= 60
                            ? 'bg-red-50 text-red-600 border border-red-200'
                            : 'bg-indigo-50 text-indigo-700'
                        }`}
                >
                    <Clock className="w-4 h-4" />
                    <span>{formatSeconds(secondsLeft ?? 0)}</span>
                </div>
            </div>

            <div className="space-y-6">
                {questions.map((q, idx) => (
                    <div key={q._id} className="bg-white rounded-2xl border border-slate-200 p-6">
                        <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                            <span className="font-semibold text-indigo-600">
                                Question {idx + 1} · {q.topic || 'General'}
                            </span>
                            <span>{q.points} pts</span>
                        </div>
                        <p className="text-base font-semibold text-slate-900 mb-4">{q.content}</p>

                        <div className="space-y-2.5">
                            {q.options.map((opt) => {
                                const selected = answers[q._id] === opt._id;
                                return (
                                    <label
                                        key={opt._id}
                                        className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition ${selected
                                                ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                                                : 'border-slate-200 hover:bg-slate-50'
                                            }`}
                                    >
                                        <input
                                            type="radio"
                                            name={`q-${q._id}`}
                                            checked={selected}
                                            onChange={() =>
                                                setAnswers((prev) => ({ ...prev, [q._id]: opt._id }))
                                            }
                                            className="accent-indigo-600"
                                        />
                                        <span className="text-sm">{opt.text}</span>
                                    </label>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-8 flex justify-end">
                <button
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold flex items-center gap-2 transition disabled:opacity-60 cursor-pointer"
                >
                    <CheckCircle2 className="w-5 h-5" />
                    {submitting ? 'Submitting...' : 'Submit Assessment'}
                </button>
            </div>
        </div>
    );
}
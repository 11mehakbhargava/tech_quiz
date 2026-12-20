import { useEffect, useState } from 'react';
import { Upload, Plus, Trash2, Download } from 'lucide-react';
import { apiRequest } from '../api/client';

const SAMPLE_CSV = [
    'content,topic,type,points,option_a,option_b,option_c,option_d,correct_option',
    '"Which HTTP method is idempotent and replaces a resource?",REST APIs,single,2,PUT,POST,PATCH,CONNECT,A',
    '"MongoDB stores records as BSON documents.",Database,true_false,2,True,False,,,A',
].join('\n');

const emptyQuestion = () => ({
    content: '',
    topic: 'General',
    points: 2,
    type: 'single',
    options: [
        { text: '', is_correct: true },
        { text: '', is_correct: false },
        { text: '', is_correct: false },
        { text: '', is_correct: false },
    ],
});

export default function QuizzesAdminPage() {
    const [quizzes, setQuizzes] = useState([]);
    const [categories, setCategories] = useState([]);
    const [tab, setTab] = useState('list');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    // CSV form state
    const [csvTitle, setCsvTitle] = useState('');
    const [csvCategory, setCsvCategory] = useState('');
    const [csvDifficulty, setCsvDifficulty] = useState('Intermediate');
    const [csvTimeLimit, setCsvTimeLimit] = useState(15);
    const [csvCooldown, setCsvCooldown] = useState(180);
    const [csvText, setCsvText] = useState('');

    // Manual form state
    const [title, setTitle] = useState('');
    const [category, setCategory] = useState('');
    const [difficulty, setDifficulty] = useState('Basic');
    const [timeLimit, setTimeLimit] = useState(10);
    const [cooldown, setCooldown] = useState(180);
    const [questions, setQuestions] = useState([emptyQuestion()]);

    async function loadAll() {
        const [qData, cData] = await Promise.all([
            apiRequest('/api/quizzes?include_unpublished=true'),
            apiRequest('/api/categories'),
        ]);
        setQuizzes(qData.quizzes || []);
        setCategories(cData.categories || []);
        if (cData.categories?.length && !category) {
            setCategory(cData.categories[0]._id);
            setCsvCategory(cData.categories[0]._id);
        }
    }

    useEffect(() => {
        loadAll().catch((err) => setError(err.message));
    }, []);

    function downloadSampleCsv() {
        const blob = new Blob([SAMPLE_CSV], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'sample_questions.csv';
        a.click();
        URL.revokeObjectURL(url);
    }

    async function handleCsvFile(e) {
        const file = e.target.files?.[0];
        if (!file) return;
        const text = await file.text();
        setCsvText(text);
    }

    async function handleCsvSubmit(e) {
        e.preventDefault();
        setError('');
        setMessage('');
        try {
            const data = await apiRequest('/api/quizzes/import-csv', {
                method: 'POST',
                body: JSON.stringify({
                    title: csvTitle,
                    category: csvCategory,
                    difficulty: csvDifficulty,
                    time_limit: Number(csvTimeLimit),
                    cooldown_days: Number(csvCooldown),
                    csvText,
                }),
            });
            setMessage(`Imported "${data.quiz.title}" with ${data.imported_count} questions!`);
            setCsvTitle('');
            setCsvText('');
            setTab('list');
            await loadAll();
        } catch (err) {
            setError(err.message);
        }
    }

    async function handleManualSubmit(e) {
        e.preventDefault();
        setError('');
        setMessage('');
        try {
            await apiRequest('/api/quizzes', {
                method: 'POST',
                body: JSON.stringify({
                    title,
                    category,
                    difficulty,
                    time_limit: Number(timeLimit),
                    cooldown_days: Number(cooldown),
                    questions: questions.map((q) => ({
                        ...q,
                        options: q.options.filter((o) => o.text.trim()),
                    })),
                }),
            });
            setMessage(`Created quiz "${title}"!`);
            setTitle('');
            setQuestions([emptyQuestion()]);
            setTab('list');
            await loadAll();
        } catch (err) {
            setError(err.message);
        }
    }

    async function togglePublish(quiz) {
        await apiRequest(`/api/quizzes/${quiz._id}`, {
            method: 'PATCH',
            body: JSON.stringify({ is_published: !quiz.is_published }),
        });
        await loadAll();
    }

    async function deleteQuiz(id) {
        await apiRequest(`/api/quizzes/${id}`, { method: 'DELETE' });
        await loadAll();
    }

    return (
        <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <h1 className="text-2xl font-bold text-slate-900">Quizzes & Bulk CSV Import</h1>
                <div className="flex gap-2">
                    {['list', 'csv', 'manual'].map((t) => (
                        <button
                            key={t}
                            onClick={() => setTab(t)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize cursor-pointer ${tab === t
                                    ? 'bg-indigo-600 text-white'
                                    : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'
                                }`}
                        >
                            {t === 'list' ? 'All Quizzes' : t === 'csv' ? 'Bulk CSV Import' : 'Manual Builder'}
                        </button>
                    ))}
                </div>
            </div>

            {message && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">{message}</div>}
            {error && <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>}

            {tab === 'list' && (
                <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
                    {quizzes.map((q) => (
                        <div key={q._id} className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <div>
                                <div className="font-bold text-slate-900">{q.title}</div>
                                <div className="text-xs text-slate-500 mt-1">
                                    {q.category?.name} · {q.difficulty} · {q.time_limit} mins · {q.question_count} Qs · Cooldown: {q.cooldown_days === 365 ? '1 Year' : '6 Months'}
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => togglePublish(q)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${q.is_published
                                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                            : 'bg-slate-100 text-slate-600'
                                        }`}
                                >
                                    {q.is_published ? 'Published' : 'Draft'}
                                </button>
                                <button
                                    onClick={() => deleteQuiz(q._id)}
                                    className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {tab === 'csv' && (
                <form onSubmit={handleCsvSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="font-bold text-slate-900">Import Quiz Questions via CSV</h2>
                        <button
                            type="button"
                            onClick={downloadSampleCsv}
                            className="text-xs font-medium text-indigo-600 flex items-center gap-1 hover:underline cursor-pointer"
                        >
                            <Download className="w-3.5 h-3.5" />
                            Download Sample CSV
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <input required value={csvTitle} onChange={(e) => setCsvTitle(e.target.value)} placeholder="Quiz Title" className="px-3 py-2 rounded-lg border border-slate-300" />
                        <select value={csvCategory} onChange={(e) => setCsvCategory(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-300">
                            {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                        </select>
                        <select value={csvDifficulty} onChange={(e) => setCsvDifficulty(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-300">
                            <option value="Basic">Basic</option>
                            <option value="Intermediate">Intermediate</option>
                            <option value="Advanced">Advanced</option>
                        </select>
                        <input type="number" min={1} value={csvTimeLimit} onChange={(e) => setCsvTimeLimit(e.target.value)} placeholder="Time (mins)" className="px-3 py-2 rounded-lg border border-slate-300" />
                        <select value={csvCooldown} onChange={(e) => setCsvCooldown(Number(e.target.value))} className="px-3 py-2 rounded-lg border border-slate-300">
                            <option value={180}>Cooldown: 6 Months (180 days)</option>
                            <option value={365}>Cooldown: 1 Year (365 days)</option>
                        </select>
                        <input type="file" accept=".csv" onChange={handleCsvFile} className="text-sm text-slate-600 py-1.5" />
                    </div>

                    <textarea
                        required
                        rows={6}
                        value={csvText}
                        onChange={(e) => setCsvText(e.target.value)}
                        placeholder="Upload a .csv file above or paste CSV rows here..."
                        className="w-full p-3 rounded-lg border border-slate-300 font-mono text-xs"
                    />

                    <button type="submit" className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium flex items-center gap-2 cursor-pointer">
                        <Upload className="w-4 h-4" />
                        Import & Publish Quiz
                    </button>
                </form>
            )}

            {tab === 'manual' && (
                <form onSubmit={handleManualSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Quiz Title" className="px-3 py-2 rounded-lg border border-slate-300" />
                        <select value={category} onChange={(e) => setCategory(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-300">
                            {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                        </select>
                        <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-300">
                            <option value="Basic">Basic</option>
                            <option value="Intermediate">Intermediate</option>
                            <option value="Advanced">Advanced</option>
                        </select>
                        <input type="number" min={1} value={timeLimit} onChange={(e) => setTimeLimit(e.target.value)} placeholder="Time (mins)" className="px-3 py-2 rounded-lg border border-slate-300" />
                        <select value={cooldown} onChange={(e) => setCooldown(Number(e.target.value))} className="px-3 py-2 rounded-lg border border-slate-300">
                            <option value={180}>Cooldown: 6 Months (180 days)</option>
                            <option value={365}>Cooldown: 1 Year (365 days)</option>
                        </select>
                    </div>

                    <div className="space-y-4">
                        {questions.map((q, qIdx) => (
                            <div key={qIdx} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-bold text-slate-800">Question {qIdx + 1}</span>
                                    {questions.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => setQuestions((prev) => prev.filter((_, i) => i !== qIdx))}
                                            className="text-xs text-red-600 hover:underline cursor-pointer"
                                        >
                                            Remove
                                        </button>
                                    )}
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                                    <input
                                        required
                                        value={q.content}
                                        onChange={(e) =>
                                            setQuestions((prev) =>
                                                prev.map((item, i) => (i === qIdx ? { ...item, content: e.target.value } : item))
                                            )
                                        }
                                        placeholder="Question text"
                                        className="md:col-span-2 px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                                    />
                                    <input
                                        value={q.topic}
                                        onChange={(e) =>
                                            setQuestions((prev) =>
                                                prev.map((item, i) => (i === qIdx ? { ...item, topic: e.target.value } : item))
                                            )
                                        }
                                        placeholder="Topic (e.g. Hooks)"
                                        className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                                    />
                                    <input
                                        type="number"
                                        min={1}
                                        value={q.points}
                                        onChange={(e) =>
                                            setQuestions((prev) =>
                                                prev.map((item, i) => (i === qIdx ? { ...item, points: Number(e.target.value) } : item))
                                            )
                                        }
                                        placeholder="Points"
                                        className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    {q.options.map((opt, oIdx) => (
                                        <div key={oIdx} className="flex items-center gap-2">
                                            <input
                                                type="radio"
                                                name={`correct-${qIdx}`}
                                                checked={opt.is_correct}
                                                onChange={() =>
                                                    setQuestions((prev) =>
                                                        prev.map((item, i) =>
                                                            i === qIdx
                                                                ? {
                                                                    ...item,
                                                                    options: item.options.map((o, j) => ({
                                                                        ...o,
                                                                        is_correct: j === oIdx,
                                                                    })),
                                                                }
                                                                : item
                                                        )
                                                    )
                                                }
                                            />
                                            <input
                                                required={oIdx < 2}
                                                value={opt.text}
                                                onChange={(e) =>
                                                    setQuestions((prev) =>
                                                        prev.map((item, i) =>
                                                            i === qIdx
                                                                ? {
                                                                    ...item,
                                                                    options: item.options.map((o, j) =>
                                                                        j === oIdx ? { ...o, text: e.target.value } : o
                                                                    ),
                                                                }
                                                                : item
                                                        )
                                                    )
                                                }
                                                placeholder={`Option ${oIdx + 1}`}
                                                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-sm"
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="flex items-center justify-between">
                        <button
                            type="button"
                            onClick={() => setQuestions((prev) => [...prev, emptyQuestion()])}
                            className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium flex items-center gap-1.5 cursor-pointer"
                        >
                            <Plus className="w-4 h-4" />
                            Add Question
                        </button>

                        <button type="submit" className="px-6 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium cursor-pointer">
                            Save & Publish Quiz
                        </button>
                    </div>
                </form>
            )}
        </div>
    );
}
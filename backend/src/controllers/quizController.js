import Quiz from '../models/quiz.js';
import Question from '../models/question.js';
import Category from '../models/category.js';
import Result from '../models/result.js';

function parseCsvLine(line) {
    const result = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
            if (inQuotes && line[i + 1] === '"') {
                current += '"';
                i++;
            } else {
                inQuotes = !inQuotes;
            }
        } else if (ch === ',' && !inQuotes) {
            result.push(current.trim());
            current = '';
        } else {
            current += ch;
        }
    }
    result.push(current.trim());
    return result;
}

function parseCsvQuestions(csvText) {
    const lines = csvText
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);

    if (lines.length < 2) {
        throw new Error('CSV must include a header row and at least one question row');
    }

    const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
    const idx = (name) => headers.indexOf(name);

    if (idx('content') === -1 || idx('correct_option') === -1) {
        throw new Error('CSV header must include content and correct_option columns');
    }

    const questions = [];
    for (let i = 1; i < lines.length; i++) {
        const cols = parseCsvLine(lines[i]);
        const get = (name) => {
            const colIndex = idx(name);
            return colIndex !== -1 ? (cols[colIndex] || '').trim() : '';
        };

        const content = get('content');
        const topic = get('topic') || 'General';
        const type = get('type') === 'true_false' ? 'true_false' : 'single';
        const points = Number(get('points') || 1);
        const rawOptions = [
            get('option_a'),
            get('option_b'),
            get('option_c'),
            get('option_d'),
        ].filter(Boolean);

        const correctRaw = get('correct_option').toUpperCase();
        const letterMap = { A: 0, B: 1, C: 2, D: 3, '1': 0, '2': 1, '3': 2, '4': 3 };

        const options = rawOptions.map((text, optIdx) => {
            const isByLetter = letterMap[correctRaw] === optIdx;
            const isByText = text.toUpperCase() === correctRaw;
            return { text, is_correct: isByLetter || isByText };
        });

        questions.push({ content, topic, type, points, options });
    }

    return questions;
}

function validateQuestionsArray(questions) {
    if (!Array.isArray(questions) || questions.length === 0) {
        return 'At least one question is required';
    }

    for (let i = 0; i < questions.length; i++) {
        const q = questions[i];
        if (!q.content || !String(q.content).trim()) {
            return `Question ${i + 1} is missing content`;
        }
        if (!Number.isFinite(Number(q.points ?? 1)) || Number(q.points ?? 1) < 1) {
            return `Question ${i + 1} must have points >= 1`;
        }
        if (q.type && !['single', 'true_false'].includes(q.type)) {
            return `Question ${i + 1} has invalid type`;
        }
        if (!Array.isArray(q.options) || q.options.length < 2) {
            return `Question ${i + 1} must have at least 2 options`;
        }
        if (q.options.some((o) => !o.text || !String(o.text).trim())) {
            return `Question ${i + 1} has an empty option`;
        }
        const correctCount = q.options.filter((o) => Boolean(o.is_correct)).length;
        if (correctCount !== 1) {
            return `Question ${i + 1} must have exactly 1 correct option`;
        }
    }
    return null;
}

export async function listQuizzes(req, res, next) {
    try {
        const filter = {};
        if (req.query.category) filter.category = req.query.category;
        if (req.query.difficulty) filter.difficulty = req.query.difficulty;
        if (req.query.mode) filter.mode = req.query.mode;

        if (req.user?.role !== 'admin' || req.query.include_unpublished !== 'true') {
            filter.is_published = true;
        }

        const quizzes = await Quiz.find(filter)
            .populate('category', 'name')
            .sort({ created_at: -1 })
            .lean();

        const quizIds = quizzes.map((q) => q._id);
        const counts = await Question.aggregate([
            { $match: { quiz: { $in: quizIds } } },
            { $group: { _id: '$quiz', count: { $sum: 1 } } },
        ]);
        const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));

        let latestResultMap = new Map();
        if (req.user?.role === 'student' && quizIds.length > 0) {
            const results = await Result.find({
                user: req.user._id,
                quiz: { $in: quizIds },
            })
                .sort({ completed_at: -1 })
                .lean();

            for (const r of results) {
                const key = r.quiz.toString();
                if (!latestResultMap.has(key)) {
                    latestResultMap.set(key, r);
                }
            }
        }

        const now = Date.now();
        const enriched = quizzes.map((q) => {
            const lastResult = latestResultMap.get(q._id.toString());
            let cooldown_status = {
                is_locked: false,
                next_eligible_at: null,
                last_score: null,
            };

            if (lastResult) {
                cooldown_status = {
                    is_locked: false,
                    next_eligible_at: null,
                    last_score: lastResult.score,
                };
            }

            return {
                ...q,
                question_count: countMap.get(q._id.toString()) || 0,
                ...(req.user?.role === 'student' && { cooldown_status }),
            };
        });

        return res.status(200).json({ quizzes: enriched });
    } catch (error) {
        next(error);
    }
}

export async function getQuiz(req, res, next) {
    try {
        const quiz = await Quiz.findById(req.params.id).populate('category', 'name').lean();
        if (!quiz) {
            return res.status(404).json({ message: 'Quiz not found' });
        }

        if (req.user?.role === 'admin') {
            const questions = await Question.find({ quiz: quiz._id }).lean();
            return res.status(200).json({ quiz, questions });
        }

        if (!quiz.is_published) {
            return res.status(404).json({ message: 'Quiz not found' });
        }

        const question_count = await Question.countDocuments({ quiz: quiz._id });
        return res.status(200).json({ quiz, question_count });
    } catch (error) {
        next(error);
    }
}

export async function createQuiz(req, res, next) {
    try {
        const {
            title,
            category,
            time_limit,
            difficulty,
            cooldown_days,
            is_published,
            questions,
        } = req.body;

        if (!title || !category || !time_limit || !difficulty) {
            return res.status(400).json({
                message: 'title, category, time_limit, and difficulty are required',
            });
        }

        const validationError = validateQuestionsArray(questions);
        if (validationError) {
            return res.status(400).json({ message: validationError });
        }

        const categoryDoc = await Category.findById(category);
        if (!categoryDoc) {
            return res.status(404).json({ message: 'Category not found' });
        }

        const quiz = await Quiz.create({
            title: title.trim(),
            category: categoryDoc._id,
            created_by: req.user._id,
            time_limit: Number(time_limit),
            difficulty,
            mode: req.body.mode === 'practice' ? 'practice' : 'assessment',
            cooldown_days: cooldown_days === 365 ? 365 : 180,
            is_published: is_published !== undefined ? Boolean(is_published) : true,
        });

        const createdQuestions = await Question.insertMany(
            questions.map((q) => ({
                quiz: quiz._id,
                content: q.content.trim(),
                topic: (q.topic || 'General').trim(),
                points: Number(q.points || 1),
                type: q.type || 'single',
                options: q.options.map((o) => ({
                    text: o.text.trim(),
                    is_correct: Boolean(o.is_correct),
                })),
            }))
        );

        return res.status(201).json({ quiz, questions: createdQuestions });
    } catch (error) {
        next(error);
    }
}

export async function importQuizCsv(req, res, next) {
    try {
        const {
            title,
            category,
            category_name,
            difficulty,
            time_limit,
            cooldown_days,
            is_published,
            csvText,
            questions: rawQuestions,
        } = req.body;

        if (!title || (!category && !category_name) || !difficulty || !time_limit) {
            return res.status(400).json({
                message: 'title, category (or category_name), difficulty, and time_limit are required',
            });
        }

        let parsedQuestions;
        try {
            parsedQuestions = Array.isArray(rawQuestions)
                ? rawQuestions
                : parseCsvQuestions(csvText || '');
        } catch (err) {
            return res.status(400).json({ message: err.message });
        }

        const validationError = validateQuestionsArray(parsedQuestions);
        if (validationError) {
            return res.status(400).json({ message: validationError });
        }

        let categoryDoc;
        if (category) {
            categoryDoc = await Category.findById(category);
            if (!categoryDoc) {
                return res.status(404).json({ message: 'Category not found' });
            }
        } else {
            const trimmedName = category_name.trim();
            categoryDoc = await Category.findOne({
                name: { $regex: `^${trimmedName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' },
            });
            if (!categoryDoc) {
                categoryDoc = await Category.create({ name: trimmedName });
            }
        }

        const quiz = await Quiz.create({
            title: title.trim(),
            category: categoryDoc._id,
            created_by: req.user._id,
            time_limit: Number(time_limit),
            difficulty,
            mode: req.body.mode === 'practice' ? 'practice' : 'assessment',
            cooldown_days: Number(cooldown_days) === 365 ? 365 : 180,
            is_published: is_published !== undefined ? Boolean(is_published) : true,
        });

        const createdQuestions = await Question.insertMany(
            parsedQuestions.map((q) => ({
                quiz: quiz._id,
                content: q.content.trim(),
                topic: (q.topic || 'General').trim(),
                points: Number(q.points || 1),
                type: q.type || 'single',
                options: q.options.map((o) => ({
                    text: o.text.trim(),
                    is_correct: Boolean(o.is_correct),
                })),
            }))
        );

        return res.status(201).json({
            quiz,
            category: categoryDoc,
            imported_count: createdQuestions.length,
        });
    } catch (error) {
        next(error);
    }
}

export async function updateQuiz(req, res, next) {
    try {
        const allowed = ['title', 'category', 'time_limit', 'difficulty', 'cooldown_days', 'is_published', 'mode'];
        const updates = {};
        for (const key of allowed) {
            if (req.body[key] !== undefined) updates[key] = req.body[key];
        }

        const quiz = await Quiz.findByIdAndUpdate(req.params.id, updates, {
            new: true,
            runValidators: true,
        });

        if (!quiz) {
            return res.status(404).json({ message: 'Quiz not found' });
        }
        return res.status(200).json({ quiz });
    } catch (error) {
        next(error);
    }
}

export async function deleteQuiz(req, res, next) {
    try {
        const quiz = await Quiz.findById(req.params.id);
        if (!quiz) {
            return res.status(404).json({ message: 'Quiz not found' });
        }
        await Question.deleteMany({ quiz: quiz._id });
        await Quiz.findByIdAndDelete(quiz._id);
        return res.status(200).json({ message: 'Quiz deleted' });
    } catch (error) {
        next(error);
    }
}
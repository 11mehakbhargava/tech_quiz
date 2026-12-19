import Quiz from '../models/quiz.js';
import Question from '../models/question.js';
import QuizAttempt from '../models/quizAttempt.js';
import Result from '../models/result.js';
import { gradeAttempt } from '../services/scoringService.js';
import { generateRecommendationsForResult } from '../services/recommendationService.js';

async function checkCooldown(userId, quiz) {
    const lastResult = await Result.findOne({ user: userId, quiz: quiz._id })
        .sort({ completed_at: -1 })
        .lean();

    if (!lastResult) return { is_locked: false, next_eligible_at: null };

    const cooldownMs = (quiz.cooldown_days || 180) * 24 * 60 * 60 * 1000;
    const eligibleAt = new Date(new Date(lastResult.completed_at).getTime() + cooldownMs);

    return {
        is_locked: Date.now() < eligibleAt.getTime(),
        next_eligible_at: eligibleAt,
    };
}

export async function startOrResumeAttempt(req, res, next) {
    try {
        const quiz = await Quiz.findById(req.params.id).populate('category', 'name').lean();
        if (!quiz || !quiz.is_published) {
            return res.status(404).json({ message: 'Quiz not found' });
        }

        const cooldown = await checkCooldown(req.user._id, quiz);
        if (cooldown.is_locked) {
            return res.status(403).json({
                message: 'Quiz is locked due to cooldown period',
                next_eligible_at: cooldown.next_eligible_at,
            });
        }

        let attempt = await QuizAttempt.findOne({
            user: req.user._id,
            quiz: quiz._id,
            status: 'in_progress',
        });

        if (!attempt) {
            const startedAt = new Date();
            const expiresAt = new Date(startedAt.getTime() + quiz.time_limit * 60 * 1000);
            attempt = await QuizAttempt.create({
                user: req.user._id,
                quiz: quiz._id,
                started_at: startedAt,
                expires_at: expiresAt,
                status: 'in_progress',
            });
        }

        const questions = await Question.find({ quiz: quiz._id }).lean();
        const sanitizedQuestions = questions.map((q) => ({
            _id: q._id,
            content: q.content,
            topic: q.topic,
            points: q.points,
            type: q.type,
            options: q.options.map((o) => ({ _id: o._id, text: o.text })),
        }));

        return res.status(200).json({
            attempt: {
                id: attempt._id,
                started_at: attempt.started_at,
                expires_at: attempt.expires_at,
                status: attempt.status,
            },
            quiz: {
                _id: quiz._id,
                title: quiz.title,
                category: quiz.category,
                time_limit: quiz.time_limit,
                difficulty: quiz.difficulty,
                cooldown_days: quiz.cooldown_days,
            },
            questions: sanitizedQuestions,
        });
    } catch (error) {
        next(error);
    }
}

export async function submitAttempt(req, res, next) {
    try {
        const quiz = await Quiz.findById(req.params.id).lean();
        if (!quiz || !quiz.is_published) {
            return res.status(404).json({ message: 'Quiz not found' });
        }

        const cooldown = await checkCooldown(req.user._id, quiz);
        if (cooldown.is_locked) {
            return res.status(403).json({
                message: 'Quiz is locked due to cooldown period',
                next_eligible_at: cooldown.next_eligible_at,
            });
        }

        const { attempt_id, answers } = req.body;
        const attempt = attempt_id
            ? await QuizAttempt.findOne({ _id: attempt_id, user: req.user._id, quiz: quiz._id })
            : await QuizAttempt.findOne({ user: req.user._id, quiz: quiz._id }).sort({ created_at: -1 });

        if (!attempt) {
            return res.status(404).json({ message: 'No active quiz attempt found' });
        }

        if (attempt.status === 'submitted') {
            return res.status(409).json({ message: 'This quiz attempt has already been submitted' });
        }

        const nowMs = Date.now();
        const graceDeadlineMs = new Date(attempt.expires_at).getTime() + 30 * 1000;
        const was_late = nowMs > graceDeadlineMs;

        const elapsedSeconds = Math.max(
            0,
            Math.round((nowMs - new Date(attempt.started_at).getTime()) / 1000)
        );
        const maxSeconds = quiz.time_limit * 60;
        const time_spent_seconds = Math.min(elapsedSeconds, maxSeconds);

        const questions = await Question.find({ quiz: quiz._id }).lean();
        const graded = gradeAttempt(questions, answers || []);

        attempt.status = 'submitted';
        await attempt.save();

        const result = await Result.create({
            user: req.user._id,
            quiz: quiz._id,
            attempt: attempt._id,
            ...graded,
            time_spent_seconds,
            completed_at: new Date(),
        });

        const recommendations = await generateRecommendationsForResult(result);

        return res.status(201).json({ result, was_late, recommendations });
    } catch (error) {
        next(error);
    }
}

export async function listMyResults(req, res, next) {
    try {
        const results = await Result.find({ user: req.user._id })
            .populate({
                path: 'quiz',
                select: 'title difficulty time_limit cooldown_days category',
                populate: { path: 'category', select: 'name' },
            })
            .sort({ completed_at: -1 });

        return res.status(200).json({ results });
    } catch (error) {
        next(error);
    }
}

export async function getResultById(req, res, next) {
    try {
        const result = await Result.findById(req.params.id).populate({
            path: 'quiz',
            select: 'title difficulty time_limit cooldown_days category',
            populate: { path: 'category', select: 'name' },
        });

        if (!result) {
            return res.status(404).json({ message: 'Result not found' });
        }

        if (
            req.user.role !== 'admin' &&
            result.user.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({ message: 'Forbidden: cannot view another user result' });
        }

        return res.status(200).json({ result });
    } catch (error) {
        next(error);
    }
}
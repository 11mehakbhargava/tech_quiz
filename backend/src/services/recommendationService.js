import Job from '../models/job.js';
import Quiz from '../models/quiz.js';
import Result from '../models/result.js';
import Recommendation from '../models/recommendation.js';

export function computeMatchScore(resultScore, _minCutoff, difficulty) {
    const bonusMap = { Basic: 0, Intermediate: 3, Advanced: 5 };
    const bonus = bonusMap[difficulty] || 0;
    return Math.min(100, Math.max(0, Math.round(resultScore + bonus)));
}

async function upsertRecommendation({ userId, resultId, job, resultScore, difficulty }) {
    const match_score = computeMatchScore(resultScore, job.min_cutoff_score, difficulty);

    const existing = await Recommendation.findOne({ user: userId, job: job._id });
    if (!existing) {
        return Recommendation.create({
            result: resultId,
            user: userId,
            job: job._id,
            match_score,
            status: 'recommended',
            recommended_at: new Date(),
        });
    }

    // Never overwrite applied, shortlisted, or rejected statuses
    if (existing.status === 'recommended' && match_score > existing.match_score) {
        existing.match_score = match_score;
        existing.result = resultId;
        await existing.save();
    }

    return existing;
}

export async function generateRecommendationsForResult(result) {
    const quiz = await Quiz.findById(result.quiz).lean();
    if (!quiz) return [];

    const matchingJobs = await Job.find({
        category: quiz.category,
        is_active: true,
        min_cutoff_score: { $lte: result.score },
    }).lean();

    const recommendations = [];
    for (const job of matchingJobs) {
        const rec = await upsertRecommendation({
            userId: result.user,
            resultId: result._id,
            job,
            resultScore: result.score,
            difficulty: quiz.difficulty,
        });
        recommendations.push(rec);
    }

    return recommendations;
}

export async function backfillRecommendationsForJob(job) {
    if (!job.is_active) return 0;

    const quizzes = await Quiz.find({ category: job.category }).lean();
    if (quizzes.length === 0) return 0;

    const quizDifficultyMap = new Map(quizzes.map((q) => [q._id.toString(), q.difficulty]));
    const quizIds = quizzes.map((q) => q._id);

    const qualifyingResults = await Result.find({
        quiz: { $in: quizIds },
        score: { $gte: job.min_cutoff_score },
    })
        .sort({ score: -1 })
        .lean();

    let count = 0;
    for (const resDoc of qualifyingResults) {
        await upsertRecommendation({
            userId: resDoc.user,
            resultId: resDoc._id,
            job,
            resultScore: resDoc.score,
            difficulty: quizDifficultyMap.get(resDoc.quiz.toString()) || 'Basic',
        });
        count += 1;
    }

    return count;
}
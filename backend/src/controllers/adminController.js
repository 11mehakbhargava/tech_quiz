import User from '../models/user.js';
import Category from '../models/category.js';
import Quiz from '../models/quiz.js';
import Result from '../models/result.js';
import Job from '../models/job.js';
import Recommendation from '../models/recommendation.js';

export async function getAnalytics(req, res, next) {
    try {
        const [
            totalUsers,
            students,
            recruiters,
            admins,
            totalCategories,
            totalQuizzes,
            publishedQuizzes,
            totalResults,
            badgeCount,
            totalJobs,
            activeJobs,
            recCounts,
            categoryDocs,
        ] = await Promise.all([
            User.countDocuments(),
            User.countDocuments({ role: 'student' }),
            User.countDocuments({ role: 'recruiter' }),
            User.countDocuments({ role: 'admin' }),
            Category.countDocuments(),
            Quiz.countDocuments(),
            Quiz.countDocuments({ is_published: true }),
            Result.countDocuments(),
            Result.countDocuments({ badge_awarded: true }),
            Job.countDocuments(),
            Job.countDocuments({ is_active: true }),
            Recommendation.aggregate([
                { $group: { _id: '$status', count: { $sum: 1 } } },
            ]),
            Category.find().sort({ name: 1 }).lean(),
        ]);

        const appStatusMap = {
            recommended: 0,
            applied: 0,
            shortlisted: 0,
            rejected: 0,
        };
        for (const row of recCounts) {
            appStatusMap[row._id] = row.count;
        }

        const badgeRate =
            totalResults > 0 ? Math.round((badgeCount / totalResults) * 100) : 0;

        const category_breakdown = await Promise.all(
            categoryDocs.map(async (cat) => {
                const [quiz_count, job_count] = await Promise.all([
                    Quiz.countDocuments({ category: cat._id }),
                    Job.countDocuments({ category: cat._id }),
                ]);
                return {
                    _id: cat._id,
                    name: cat.name,
                    quiz_count,
                    job_count,
                };
            })
        );

        return res.status(200).json({
            users: { total: totalUsers, students, recruiters, admins },
            categories: totalCategories,
            quizzes: { total: totalQuizzes, published: publishedQuizzes },
            attempts: {
                total_results: totalResults,
                badge_awarded_count: badgeCount,
                badge_rate_percentage: badgeRate,
            },
            jobs: { total: totalJobs, active: activeJobs },
            applications: appStatusMap,
            category_breakdown,
        });
    } catch (error) {
        next(error);
    }
}
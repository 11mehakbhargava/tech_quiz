import Job from '../models/job.js';
import Category from '../models/category.js';
import Result from '../models/result.js';
import Recommendation from '../models/recommendation.js';
import { backfillRecommendationsForJob } from '../services/recommendationService.js';

export async function listJobs(req, res, next) {
    try {
        const filter = {};
        if (req.query.category) filter.category = req.query.category;

        if (req.user?.role === 'recruiter') {
            filter.recruiter = req.user._id;
        } else {
            filter.is_active = true;
        }

        const jobs = await Job.find(filter)
            .populate('category', 'name')
            .populate('recruiter', 'username email')
            .sort({ created_at: -1 });

        return res.status(200).json({ jobs });
    } catch (error) {
        next(error);
    }
}

export async function createJob(req, res, next) {
    try {
        const {
            title,
            company_name,
            category,
            min_cutoff_score,
            experience_level,
            location,
            is_active,
        } = req.body;

        if (
            !title ||
            !company_name ||
            !category ||
            min_cutoff_score === undefined ||
            !experience_level ||
            !location
        ) {
            return res.status(400).json({
                message:
                    'title, company_name, category, min_cutoff_score, experience_level, and location are required',
            });
        }

        const categoryDoc = await Category.findById(category);
        if (!categoryDoc) {
            return res.status(404).json({ message: 'Category not found' });
        }

        const job = await Job.create({
            recruiter: req.user._id,
            category: categoryDoc._id,
            title: title.trim(),
            company_name: company_name.trim(),
            min_cutoff_score: Number(min_cutoff_score),
            experience_level: experience_level.trim(),
            location: location.trim(),
            is_active: is_active !== undefined ? Boolean(is_active) : true,
        });

        const backfilled_count = await backfillRecommendationsForJob(job);

        return res.status(201).json({ job, backfilled_count });
    } catch (error) {
        next(error);
    }
}

export async function updateJob(req, res, next) {
    try {
        const job = await Job.findById(req.params.id);
        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        if (job.recruiter.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Forbidden: you do not own this job' });
        }

        const allowed = [
            'title',
            'company_name',
            'category',
            'min_cutoff_score',
            'experience_level',
            'location',
            'is_active',
        ];
        for (const key of allowed) {
            if (req.body[key] !== undefined) job[key] = req.body[key];
        }

        await job.save();
        await backfillRecommendationsForJob(job);

        return res.status(200).json({ job });
    } catch (error) {
        next(error);
    }
}

export async function listMyRecommendations(req, res, next) {
    try {
        const recommendations = await Recommendation.find({ user: req.user._id })
            .populate({
                path: 'job',
                populate: { path: 'category', select: 'name' },
            })
            .populate({
                path: 'result',
                select: 'score badge_awarded completed_at quiz',
                populate: { path: 'quiz', select: 'title difficulty' },
            })
            .sort({ updated_at: -1 });

        return res.status(200).json({ recommendations });
    } catch (error) {
        next(error);
    }
}

export async function applyToRecommendation(req, res, next) {
    try {
        const rec = await Recommendation.findById(req.params.id);
        if (!rec) {
            return res.status(404).json({ message: 'Recommendation not found' });
        }

        if (rec.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Forbidden: not your recommendation' });
        }

        if (rec.status !== 'recommended') {
            return res.status(400).json({ message: `Application is already ${rec.status}` });
        }

        rec.status = 'applied';
        await rec.save();

        return res.status(200).json({ recommendation: rec });
    } catch (error) {
        next(error);
    }
}

export async function listRecruiterCandidates(req, res, next) {
    try {
        const myJobs = await Job.find({ recruiter: req.user._id }).select('_id').lean();
        const myJobIds = myJobs.map((j) => j._id);

        const applied_candidates = await Recommendation.find({
            job: { $in: myJobIds },
            status: { $in: ['applied', 'shortlisted', 'rejected'] },
        })
            .populate('user', 'username email')
            .populate({
                path: 'job',
                select: 'title company_name min_cutoff_score category',
                populate: { path: 'category', select: 'name' },
            })
            .populate({
                path: 'result',
                select: 'score badge_awarded completed_at quiz',
                populate: { path: 'quiz', select: 'title difficulty' },
            })
            .sort({ updated_at: -1 });

        const verified_talent_pool = await Result.find({ badge_awarded: true })
            .populate('user', 'username email')
            .populate({
                path: 'quiz',
                select: 'title difficulty category',
                populate: { path: 'category', select: 'name' },
            })
            .sort({ score: -1, completed_at: -1 });

        return res.status(200).json({
            applied_candidates,
            verified_talent_pool,
        });
    } catch (error) {
        next(error);
    }
}

export async function updateRecommendationStatus(req, res, next) {
    try {
        const { status, recruiter_note } = req.body;
        if (!['shortlisted', 'rejected'].includes(status)) {
            return res
                .status(400)
                .json({ message: 'Status must be shortlisted or rejected' });
        }

        const rec = await Recommendation.findById(req.params.id).populate('job');
        if (!rec) {
            return res.status(404).json({ message: 'Application not found' });
        }

        if (rec.job.recruiter.toString() !== req.user._id.toString()) {
            return res
                .status(403)
                .json({ message: 'Forbidden: you do not own this job posting' });
        }

        if (rec.status === 'recommended') {
            return res
                .status(400)
                .json({ message: 'Candidate has not applied to this job yet' });
        }

        rec.status = status;
        if (recruiter_note !== undefined) {
            rec.recruiter_note = String(recruiter_note).trim();
        }
        await rec.save();

        return res.status(200).json({ recommendation: rec });
    } catch (error) {
        next(error);
    }
}
import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema(
    {
        recruiter: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Category',
            required: true,
        },
        title: {
            type: String,
            required: [true, 'Job title is required'],
            trim: true,
        },
        company_name: {
            type: String,
            required: [true, 'Company name is required'],
            trim: true,
        },
        min_cutoff_score: {
            type: Number,
            required: [true, 'Minimum cutoff score is required'],
            min: [0, 'Cutoff must be between 0 and 100'],
            max: [100, 'Cutoff must be between 0 and 100'],
        },
        experience_level: {
            type: String,
            required: [true, 'Experience level is required'],
            trim: true,
        },
        location: {
            type: String,
            required: [true, 'Location is required'],
            trim: true,
        },
        is_active: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    }
);

export default mongoose.model('Job', jobSchema);
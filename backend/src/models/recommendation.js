import mongoose from 'mongoose';

const recommendationSchema = new mongoose.Schema(
    {
        result: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Result',
            required: true,
        },
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        job: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Job',
            required: true,
        },
        match_score: {
            type: Number,
            required: true,
            min: 0,
            max: 100,
        },
        status: {
            type: String,
            enum: ['recommended', 'applied', 'shortlisted', 'rejected'],
            default: 'recommended',
        },
        recruiter_note: {
            type: String,
            default: '',
            trim: true,
        },
        recommended_at: {
            type: Date,
            default: Date.now,
        },
    },
    {
        timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    }
);

recommendationSchema.index({ user: 1, job: 1 }, { unique: true });

export default mongoose.model('Recommendation', recommendationSchema);
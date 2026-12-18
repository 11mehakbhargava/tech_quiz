import mongoose from 'mongoose';

const quizAttemptSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        quiz: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Quiz',
            required: true,
        },
        started_at: {
            type: Date,
            required: true,
            default: Date.now,
        },
        expires_at: {
            type: Date,
            required: true,
        },
        status: {
            type: String,
            enum: ['in_progress', 'submitted'],
            default: 'in_progress',
        },
    },
    {
        timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    }
);

quizAttemptSchema.index({ user: 1, quiz: 1, status: 1 });

export default mongoose.model('QuizAttempt', quizAttemptSchema);
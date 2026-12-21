import mongoose from 'mongoose';

const quizSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Quiz title is required'],
            trim: true,
        },
        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Category',
            required: [true, 'Category is required'],
        },
        created_by: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Creator is required'],
        },
        time_limit: {
            type: Number,
            required: [true, 'Time limit (minutes) is required'],
            min: [1, 'Time limit must be at least 1 minute'],
        },
        difficulty: {
            type: String,
            enum: ['Basic', 'Intermediate', 'Advanced'],
            required: [true, 'Difficulty is required'],
        },
        mode: {
            type: String,
            enum: ['assessment', 'practice'],
            default: 'assessment',
        },
        cooldown_days: {
            type: Number,
            enum: [180, 365],
            default: 180,
        },
        is_published: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    }
);

export default mongoose.model('Quiz', quizSchema);
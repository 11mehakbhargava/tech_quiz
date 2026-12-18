import mongoose from 'mongoose';

const topicBreakdownSchema = new mongoose.Schema(
    {
        topic: { type: String, required: true },
        correct: { type: Number, required: true },
        total: { type: Number, required: true },
        percentage: { type: Number, required: true },
    },
    { _id: false }
);

const answerSummarySchema = new mongoose.Schema(
    {
        question: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Question',
            required: true,
        },
        content: { type: String, required: true },
        topic: { type: String, default: 'General' },
        selected_option_id: {
            type: mongoose.Schema.Types.ObjectId,
            default: null,
        },
        selected_option_text: { type: String, default: '' },
        correct_option_id: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
        },
        correct_option_text: { type: String, required: true },
        is_correct: { type: Boolean, required: true },
        points_earned: { type: Number, required: true },
        points_possible: { type: Number, required: true },
    },
    { _id: false }
);

const resultSchema = new mongoose.Schema(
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
        attempt: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'QuizAttempt',
            required: true,
            unique: true,
        },
        score: {
            type: Number,
            required: true,
            min: 0,
            max: 100,
        },
        earned_points: { type: Number, required: true },
        total_points: { type: Number, required: true },
        total_questions: { type: Number, required: true },
        correct_count: { type: Number, required: true },
        time_spent_seconds: { type: Number, required: true, min: 0 },
        badge_awarded: { type: Boolean, default: false },
        topic_breakdown: { type: [topicBreakdownSchema], default: [] },
        answers_summary: { type: [answerSummarySchema], default: [] },
        completed_at: { type: Date, default: Date.now },
    },
    {
        timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    }
);

resultSchema.index({ user: 1, quiz: 1, completed_at: -1 });

export default mongoose.model('Result', resultSchema);
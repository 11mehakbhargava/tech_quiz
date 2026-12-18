import mongoose from 'mongoose';

const optionSchema = new mongoose.Schema({
    text: {
        type: String,
        required: [true, 'Option text is required'],
        trim: true,
    },
    is_correct: {
        type: Boolean,
        default: false,
    },
});

const questionSchema = new mongoose.Schema(
    {
        quiz: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Quiz',
            required: [true, 'Quiz reference is required'],
        },
        content: {
            type: String,
            required: [true, 'Question content is required'],
            trim: true,
        },
        topic: {
            type: String,
            default: 'General',
            trim: true,
        },
        points: {
            type: Number,
            default: 1,
            min: [1, 'Points must be at least 1'],
        },
        type: {
            type: String,
            enum: ['single', 'true_false'],
            default: 'single',
        },
        options: {
            type: [optionSchema],
            validate: [
                {
                    validator: (opts) => Array.isArray(opts) && opts.length >= 2,
                    message: 'A question must have at least 2 options',
                },
                {
                    validator: (opts) =>
                        Array.isArray(opts) && opts.filter((o) => o.is_correct).length === 1,
                    message: 'A question must have exactly 1 correct option',
                },
            ],
        },
    },
    {
        timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    }
);

export default mongoose.model('Question', questionSchema);
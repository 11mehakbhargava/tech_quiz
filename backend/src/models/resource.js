import mongoose from 'mongoose';

const resourceSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Resource title is required'],
            trim: true,
        },
        type: {
            type: String,
            enum: ['course', 'notes', 'roadmap'],
            required: [true, 'Resource type is required'],
        },
        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Category',
            required: [true, 'Category is required'],
        },
        description: {
            type: String,
            default: '',
            trim: true,
        },
        topics: {
            type: [String],
            default: [],
        },
        url: {
            type: String,
            default: '',
            trim: true,
        },
        created_by: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
    },
    {
        timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    }
);

export default mongoose.model('Resource', resourceSchema);
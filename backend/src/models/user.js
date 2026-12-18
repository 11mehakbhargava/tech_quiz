import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
    {
        username: {
            type: String,
            required: [true, 'Username is required'],
            trim: true,
        },
        email: {
            type: String,
            required: [true, 'Email is required'],
            unique: true,
            lowercase: true,
            trim: true,
        },
        role: {
            type: String,
            enum: ['student', 'admin', 'recruiter'],
            default: 'student',
        },
        password_hash: {
            type: String,
            default: null,
        },
        external_id: {
            type: String,
            unique: true,
            sparse: true,
        },
    },
    {
        timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    }
);

export default mongoose.model('User', userSchema);
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/user.js';

function signToken(user) {
    return jwt.sign(
        { user_id: user._id.toString(), role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
    );
}

function sanitizeUser(user) {
    return {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        created_at: user.created_at,
    };
}

export async function register(req, res, next) {
    try {
        const { username, email, password, role } = req.body;

        if (!username || !email || !password) {
            return res
                .status(400)
                .json({ message: 'Username, email, and password are required' });
        }

        if (password.length < 6) {
            return res
                .status(400)
                .json({ message: 'Password must be at least 6 characters' });
        }

        if (role === 'admin') {
            return res
                .status(403)
                .json({ message: 'Admin accounts cannot be created via public signup' });
        }

        const assignedRole = role || 'student';
        if (!['student', 'recruiter'].includes(assignedRole)) {
            return res
                .status(400)
                .json({ message: 'Role must be either student or recruiter' });
        }

        const normalizedEmail = email.toLowerCase().trim();
        const existing = await User.findOne({ email: normalizedEmail });
        if (existing) {
            return res.status(409).json({ message: 'Email is already registered' });
        }

        const password_hash = await bcrypt.hash(password, 10);
        const user = await User.create({
            username: username.trim(),
            email: normalizedEmail,
            role: assignedRole,
            password_hash,
        });

        const token = signToken(user);
        return res.status(201).json({ token, user: sanitizeUser(user) });
    } catch (error) {
        next(error);
    }
}

export async function login(req, res, next) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res
                .status(400)
                .json({ message: 'Email and password are required' });
        }

        const user = await User.findOne({ email: email.toLowerCase().trim() });
        if (!user) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        if (!user.password_hash) {
            return res.status(401).json({
                message:
                    'This account is synced via webhook and has no password set for email login',
            });
        }

        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const token = signToken(user);
        return res.status(200).json({ token, user: sanitizeUser(user) });
    } catch (error) {
        next(error);
    }
}

export async function getMe(req, res) {
    return res.status(200).json({ user: sanitizeUser(req.user) });
}
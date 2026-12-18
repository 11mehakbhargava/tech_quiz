import jwt from 'jsonwebtoken';
import User from '../models/user.js';

export async function protect(req, res, next) {
    try {
        const authHeader = req.headers.authorization || '';
        if (!authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ message: 'Not authorized, token missing' });
        }

        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decoded.user_id).select('-password_hash');
        if (!user) {
            return res.status(401).json({ message: 'User no longer exists' });
        }

        req.user = user;
        next();
    } catch {
        return res.status(401).json({ message: 'Not authorized, invalid token' });
    }
}

export function authorize(...allowedRoles) {
    return (req, res, next) => {
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                message: 'Forbidden: you do not have permission for this action',
            });
        }
        next();
    };
}

export async function optionalProtect(req, _res, next) {
    try {
        const authHeader = req.headers.authorization || '';
        if (authHeader.startsWith('Bearer ')) {
            const token = authHeader.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const user = await User.findById(decoded.user_id).select('-password_hash');
            if (user) req.user = user;
        }
    } catch {
        // Ignore invalid/expired token for optional auth
    }
    next();
}
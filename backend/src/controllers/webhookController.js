import { Webhook } from 'svix';
import User from '../models/user.js';

function parseWebhookUser(event) {
    // Clerk-style payload
    if (event?.data && typeof event.data === 'object') {
        const data = event.data;
        const email =
            data.email_addresses?.[0]?.email_address ||
            data.email ||
            '';
        const fullName = [data.first_name, data.last_name]
            .filter(Boolean)
            .join(' ')
            .trim();
        const rawRole = data.public_metadata?.role;
        const role = rawRole === 'recruiter' ? 'recruiter' : 'student';

        return {
            external_id: data.id || undefined,
            email: email.toLowerCase().trim(),
            username: (data.username || fullName || email.split('@')[0] || 'User').trim(),
            role,
        };
    }

    // Flat custom payload
    const email = (event?.email || '').toLowerCase().trim();
    const role = event?.role === 'recruiter' ? 'recruiter' : 'student';

    return {
        external_id: event?.external_id || undefined,
        email,
        username: (event?.username || email.split('@')[0] || 'User').trim(),
        role,
    };
}

export async function handleSvixWebhook(req, res, next) {
    try {
        const svixId = req.headers['svix-id'];
        const svixTimestamp = req.headers['svix-timestamp'];
        const svixSignature = req.headers['svix-signature'];

        if (!svixId || !svixTimestamp || !svixSignature) {
            return res.status(400).json({ message: 'Missing Svix signature headers' });
        }

        const secret = process.env.SVIX_WEBHOOK_SECRET;
        if (!secret) {
            return res.status(500).json({ message: 'SVIX_WEBHOOK_SECRET not configured' });
        }

        const rawBody = Buffer.isBuffer(req.body)
            ? req.body.toString('utf8')
            : JSON.stringify(req.body);

        let event;
        try {
            const wh = new Webhook(secret);
            event = wh.verify(rawBody, {
                'svix-id': svixId,
                'svix-timestamp': svixTimestamp,
                'svix-signature': svixSignature,
            });
        } catch {
            return res.status(400).json({ message: 'Invalid webhook signature' });
        }

        const parsed = parseWebhookUser(event);
        if (!parsed.email) {
            return res.status(400).json({ message: 'Webhook payload missing email' });
        }

        const query = parsed.external_id
            ? { $or: [{ external_id: parsed.external_id }, { email: parsed.email }] }
            : { email: parsed.email };

        const update = {
            username: parsed.username,
            email: parsed.email,
            role: parsed.role,
            ...(parsed.external_id && { external_id: parsed.external_id }),
        };

        const user = await User.findOneAndUpdate(query, { $set: update }, {
            new: true,
            upsert: true,
            runValidators: true,
            setDefaultsOnInsert: true,
        });

        return res.status(200).json({
            received: true,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                external_id: user.external_id,
            },
        });
    } catch (error) {
        next(error);
    }
}
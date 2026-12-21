import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import authRoutes from './routes/authRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import quizRoutes from './routes/quizRoutes.js';
import resultRoutes from './routes/resultRoutes.js';
import { handleSvixWebhook } from './controllers/webhookController.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import jobRoutes from './routes/jobRoutes.js';
import recommendationRoutes from './routes/recommendationRoutes.js';
import recruiterRoutes from './routes/recruiterRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import resourceRoutes from './routes/resourceRoutes.js';
const app = express();

app.use(cors());

// Svix webhook raw body MUST come before express.json()
app.post(
    '/webhook',
    express.raw({ type: 'application/json' }),
    handleSvixWebhook
);

app.use(express.json({ limit: '5mb' }));

app.get('/api/health', (req, res) => {
    const dbReady = mongoose.connection.readyState === 1;
    res.status(200).json({
        status: 'ok',
        database: dbReady ? 'connected' : 'disconnected',
    });
});

app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/results', resultRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/recruiter', recruiterRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/resources', resourceRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
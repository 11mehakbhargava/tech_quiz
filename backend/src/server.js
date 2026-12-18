import 'dotenv/config';
import { connectDB } from './config/db.js';
import app from './app.js';

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/techquiz';

async function startServer() {
    try {
        await connectDB(MONGO_URI);
        console.log('MongoDB connected');
        app.listen(PORT, () => {
            console.log(`TECHQUIZ API running on http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error.message);
        process.exit(1);
    }
}

startServer();
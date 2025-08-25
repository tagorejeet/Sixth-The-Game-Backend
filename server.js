import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import cron from 'node-cron';

import { ensureDbsExist } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import gameRoutes from './routes/gameRoutes.js';
import statsRoutes from './routes/statsRoutes.js';
import { updateDailyWord } from './controllers/gameController.js';

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

// Ensure Cloudant databases exist before starting
ensureDbsExist().then(() => {
    // Initial word update on server start
    updateDailyWord();
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/game', gameRoutes);
app.use('/api/stats', statsRoutes);

// Schedule daily word update at 1:00 AM IST (19:30 UTC)
cron.schedule('30 19 * * *', () => {
    console.log('Running cron job to update daily word...');
    updateDailyWord();
}, {
    scheduled: true,
    timezone: "UTC"
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
import express from 'express';
import { getStats, recordWin, recordLoss } from '../controllers/statsController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getStats);
router.post('/win', protect, recordWin);
router.post('/loss', protect, recordLoss);

export default router;
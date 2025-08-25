import express from 'express';
// Make sure you import validateWord from the controller
import { getDailyWord, validateWord } from '../controllers/gameController.js'; 
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/daily-word', protect, getDailyWord);

// Add this new line to connect the validation function to the URL
router.post('/validate', protect, validateWord); 

export default router;

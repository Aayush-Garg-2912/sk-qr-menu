import express from 'express';
import { createFeedback, getFeedbacks, getPublicFeedbacks } from '../controllers/feedbackController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Public route to submit feedback
router.post('/shop/:shopId', createFeedback);

// Public route to get shop reviews
router.get('/shop/:shopId', getPublicFeedbacks);

// Private route for admin to view feedback
router.get('/', protect, getFeedbacks);

export default router;

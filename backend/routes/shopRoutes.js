import express from 'express';
import { protect } from '../middleware/auth.js';
import { addSection, removeSection, reorderSections } from '../controllers/shopController.js';

const router = express.Router();

router.post('/sections', protect, addSection);
router.put('/sections/reorder', protect, reorderSections);
router.delete('/sections/:sectionName', protect, removeSection);

export default router;

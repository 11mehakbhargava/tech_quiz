import { Router } from 'express';
import { listMyResults, getResultById } from '../controllers/attemptController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/my', protect, authorize('student'), listMyResults);
router.get('/:id', protect, authorize('student', 'admin'), getResultById);

export default router;
import { Router } from 'express';
import {
    listMyRecommendations,
    applyToRecommendation,
    updateRecommendationStatus,
} from '../controllers/jobController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/my', protect, authorize('student'), listMyRecommendations);
router.post('/:id/apply', protect, authorize('student'), applyToRecommendation);
router.patch('/:id/status', protect, authorize('recruiter'), updateRecommendationStatus);

export default router;
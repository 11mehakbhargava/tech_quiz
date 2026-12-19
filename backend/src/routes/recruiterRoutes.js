import { Router } from 'express';
import { listRecruiterCandidates } from '../controllers/jobController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/candidates', protect, authorize('recruiter'), listRecruiterCandidates);

export default router;
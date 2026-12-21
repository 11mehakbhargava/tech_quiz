import { Router } from 'express';
import { listJobs, createJob, updateJob } from '../controllers/jobController.js';
import { protect, authorize, optionalProtect } from '../middleware/auth.js';

const router = Router();

router.get('/', optionalProtect, listJobs);
router.post('/', protect, authorize('recruiter'), createJob);
router.patch('/:id', protect, authorize('recruiter'), updateJob);

export default router;
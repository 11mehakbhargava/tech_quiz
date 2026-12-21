import { Router } from 'express';
import {
    listResources,
    createResource,
    deleteResource,
} from '../controllers/resourceController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/', listResources);
router.post('/', protect, authorize('admin'), createResource);
router.delete('/:id', protect, authorize('admin'), deleteResource);

export default router;
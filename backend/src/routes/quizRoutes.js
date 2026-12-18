import { Router } from 'express';
import {
    listQuizzes,
    getQuiz,
    createQuiz,
    importQuizCsv,
    updateQuiz,
    deleteQuiz,
} from '../controllers/quizController.js';
import {
    startOrResumeAttempt,
    submitAttempt,
} from '../controllers/attemptController.js';
import { protect, authorize, optionalProtect } from '../middleware/auth.js';

const router = Router();

router.get('/', optionalProtect, listQuizzes);
router.post('/import-csv', protect, authorize('admin'), importQuizCsv);
router.post('/', protect, authorize('admin'), createQuiz);
router.post('/:id/start', protect, authorize('student'), startOrResumeAttempt);
router.post('/:id/submit', protect, authorize('student'), submitAttempt);
router.get('/:id', optionalProtect, getQuiz);
router.patch('/:id', protect, authorize('admin'), updateQuiz);
router.delete('/:id', protect, authorize('admin'), deleteQuiz);

export default router;
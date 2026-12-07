import { Router } from 'express';
import { body } from 'express-validator';
import {
  completeWeeklyChallenge,
  createGoal,
  deleteGoal,
  getMyAchievementsAndScoreHistory,
  joinWeeklyChallenge,
  listMyGoals,
  listWeeklyChallenges,
  updateGoalProgress
} from '../controllers/plannerController.js';
import { authenticate, optionalAuthenticate } from '../middleware/auth.js';
import { handleValidationErrors } from '../middleware/validate.js';

const router = Router();

router.get('/goals', authenticate, listMyGoals);
router.post(
  '/goals',
  authenticate,
  [
    body('title').trim().isLength({ min: 3, max: 140 }).withMessage('Title must be 3-140 characters'),
    body('category').isIn([
      'plant_trees',
      'save_electricity',
      'reduce_plastic',
      'public_transport',
      'save_water',
      'recycle_waste',
      'protect_biodiversity',
      'reduce_consumption'
    ]),
    body('targetValue').isInt({ min: 1, max: 100000 }),
    handleValidationErrors
  ],
  createGoal
);
router.patch('/goals/:id', authenticate, updateGoalProgress);
router.delete('/goals/:id', authenticate, deleteGoal);

router.get('/challenges', optionalAuthenticate, listWeeklyChallenges);
router.post('/challenges/:id/join', authenticate, joinWeeklyChallenge);
router.post('/challenges/:id/complete', authenticate, completeWeeklyChallenge);

router.get('/achievements', authenticate, getMyAchievementsAndScoreHistory);

export default router;

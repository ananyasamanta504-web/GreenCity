import { Router } from 'express';
import { body } from 'express-validator';
import {
  createPledge,
  getLeaderboard,
  joinPlantationDrive,
  listPlantationDrives,
  listPledgesAndStats,
  submitContactMessage,
  submitContentReport
} from '../controllers/communityController.js';
import { authenticate, optionalAuthenticate } from '../middleware/auth.js';
import { handleValidationErrors } from '../middleware/validate.js';

const router = Router();

router.get('/pledges', listPledgesAndStats);
router.post(
  '/pledges',
  optionalAuthenticate,
  [
    body('category').isIn([
      'reduce_plastic',
      'save_electricity',
      'save_water',
      'protect_forests',
      'reduce_carbon',
      'sustainable_transport',
      'protect_biodiversity',
      'promote_recycling'
    ]),
    body('statement').trim().isLength({ min: 8, max: 280 }).withMessage('Pledge must be 8-280 characters'),
    body('country').trim().notEmpty(),
    handleValidationErrors
  ],
  createPledge
);

router.get('/leaderboard', getLeaderboard);
router.get('/drives', optionalAuthenticate, listPlantationDrives);
router.post('/drives/:id/join', authenticate, joinPlantationDrive);

router.post(
  '/reports',
  optionalAuthenticate,
  [
    body('targetType').isIn(['pledge', 'green_location']),
    body('targetId').isMongoId(),
    body('reason').trim().isLength({ min: 5, max: 500 }),
    handleValidationErrors
  ],
  submitContentReport
);

router.post(
  '/contact',
  [
    body('name').trim().isLength({ min: 2, max: 100 }),
    body('email').isEmail().normalizeEmail(),
    body('subject').trim().isLength({ min: 3, max: 160 }),
    body('message').trim().isLength({ min: 10, max: 2500 }),
    handleValidationErrors
  ],
  submitContactMessage
);

export default router;

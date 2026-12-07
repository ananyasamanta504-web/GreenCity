import { Router } from 'express';
import { body } from 'express-validator';
import {
  createLocationAdmin,
  createPlantationDriveAdmin,
  createWeeklyChallengeAdmin,
  deleteLocationAdmin,
  getAdminAnalytics,
  listAllUsersAdmin,
  listContactMessagesAdmin,
  listLocationsForAdmin,
  listReportsAdmin,
  resolveReportAdmin,
  updateContactMessageStatusAdmin,
  updateUserAdmin,
  verifyOrRejectLocation
} from '../controllers/adminController.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { handleValidationErrors } from '../middleware/validate.js';

const router = Router();

router.use(authenticate, requireRole('admin'));

router.get('/analytics', getAdminAnalytics);
router.get('/users', listAllUsersAdmin);
router.patch('/users/:id', updateUserAdmin);

router.get('/locations', listLocationsForAdmin);
router.post(
  '/locations',
  [
    body('name').trim().notEmpty(),
    body('category').notEmpty(),
    body('country').trim().notEmpty(),
    body('lat').isFloat({ min: -90, max: 90 }),
    body('lng').isFloat({ min: -180, max: 180 }),
    handleValidationErrors
  ],
  createLocationAdmin
);
router.patch('/locations/:id/verify', verifyOrRejectLocation);
router.delete('/locations/:id', deleteLocationAdmin);

router.post(
  '/drives',
  [
    body('title').trim().notEmpty(),
    body('description').trim().notEmpty(),
    body('organizer').trim().notEmpty(),
    body('country').trim().notEmpty(),
    body('city').trim().notEmpty(),
    body('lat').isFloat({ min: -90, max: 90 }),
    body('lng').isFloat({ min: -180, max: 180 }),
    body('eventDate').isISO8601(),
    handleValidationErrors
  ],
  createPlantationDriveAdmin
);

router.post(
  '/challenges',
  [
    body('title').trim().notEmpty(),
    body('description').trim().notEmpty(),
    body('category').notEmpty(),
    handleValidationErrors
  ],
  createWeeklyChallengeAdmin
);

router.get('/reports', listReportsAdmin);
router.patch('/reports/:id', resolveReportAdmin);

router.get('/messages', listContactMessagesAdmin);
router.patch('/messages/:id', updateContactMessageStatusAdmin);

export default router;

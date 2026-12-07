import { Router } from 'express';
import { body } from 'express-validator';
import { listMapLocations, suggestGreenLocation } from '../controllers/mapController.js';
import { authenticate } from '../middleware/auth.js';
import { handleValidationErrors } from '../middleware/validate.js';

const router = Router();

router.get('/locations', listMapLocations);
router.post(
  '/locations/suggest',
  authenticate,
  [
    body('name').trim().isLength({ min: 2, max: 160 }),
    body('category').isIn([
      'park',
      'forest',
      'garden',
      'protected_area',
      'green_space',
      'tree_plantation',
      'recycling',
      'waste_collection',
      'renewable_energy',
      'public_transport'
    ]),
    body('country').trim().notEmpty(),
    body('lat').isFloat({ min: -90, max: 90 }),
    body('lng').isFloat({ min: -180, max: 180 }),
    handleValidationErrors
  ],
  suggestGreenLocation
);

export default router;

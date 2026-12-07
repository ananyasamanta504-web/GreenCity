import { Router } from 'express';
import { body } from 'express-validator';
import {
  getCurrentUser,
  loginUser,
  registerUser,
  updateProfilePreferences
} from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { handleValidationErrors } from '../middleware/validate.js';

const router = Router();

router.post(
  '/register',
  [
    body('fullName').trim().isLength({ min: 2, max: 100 }).withMessage('Full name must be 2-100 characters'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 8, max: 128 }).withMessage('Password must be at least 8 characters'),
    body('country').trim().notEmpty().withMessage('Country is required'),
    body('city').trim().notEmpty().withMessage('City is required'),
    handleValidationErrors
  ],
  registerUser
);

router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
    handleValidationErrors
  ],
  loginUser
);

router.get('/me', authenticate, getCurrentUser);
router.patch('/preferences', authenticate, updateProfilePreferences);

export default router;

import { Router } from 'express';
import {
  computeCarbonFootprint,
  deleteCarbonEntry,
  getCarbonFactorsCatalog,
  getCarbonHistory
} from '../controllers/carbonController.js';
import { authenticate, optionalAuthenticate } from '../middleware/auth.js';

const router = Router();

router.get('/factors', getCarbonFactorsCatalog);
router.post('/calculate', optionalAuthenticate, computeCarbonFootprint);
router.get('/history', authenticate, getCarbonHistory);
router.delete('/history/:id', authenticate, deleteCarbonEntry);

export default router;

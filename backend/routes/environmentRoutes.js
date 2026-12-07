import { Router } from 'express';
import {
  getCountryClimateIndicators,
  getEnvironmentOverview,
  getGlobalClimateAlerts
} from '../controllers/environmentController.js';

const router = Router();

router.get('/overview', getEnvironmentOverview);
router.get('/alerts', getGlobalClimateAlerts);
router.get('/country/:countryCode', getCountryClimateIndicators);

export default router;

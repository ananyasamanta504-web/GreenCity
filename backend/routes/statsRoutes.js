import { Router } from 'express';
import { getGlobalPlatformStats } from '../controllers/statsController.js';

const router = Router();

router.get('/global', getGlobalPlatformStats);

export default router;

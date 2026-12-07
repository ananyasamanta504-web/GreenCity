import { Router } from 'express';
import { listCountries, reverseGeocode, searchLocations } from '../controllers/locationController.js';

const router = Router();

router.get('/countries', listCountries);
router.get('/search', searchLocations);
router.get('/reverse', reverseGeocode);

export default router;

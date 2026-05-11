import { Router } from 'express';
import { searchUniversities, nearbyUniversities, getUniversity } from '../../controllers/university.controller';
import { apiRateLimit } from '../../middleware/rateLimit.middleware';

export const universityRouter = Router();

// Public endpoints — no auth required
universityRouter.get('/search', apiRateLimit, searchUniversities);      // GET /universities/search?q=LPU
universityRouter.get('/nearby', apiRateLimit, nearbyUniversities);      // GET /universities/nearby?lat=&lng=&radius=
universityRouter.get('/:id', apiRateLimit, getUniversity);              // GET /universities/:id

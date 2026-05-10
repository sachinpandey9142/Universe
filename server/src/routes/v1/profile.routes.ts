import { Router } from 'express';
import { me, profileStats, getUserProfile } from '../../controllers/profile.controller';
import { authenticate } from '../../middleware/auth.middleware';

export const profileRouter = Router();

profileRouter.get('/me', authenticate(), me);
profileRouter.get('/stats', authenticate(), profileStats);
profileRouter.get('/:userId', getUserProfile);

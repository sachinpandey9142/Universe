import { Router } from 'express';
import { getTargetedAds, clickAd } from '../../controllers/monetization.controller';
import { authenticate } from '../../middleware/auth.middleware';

export const monetizationRouter = Router();

monetizationRouter.use(authenticate(true));

monetizationRouter.get('/ads', getTargetedAds);
monetizationRouter.post('/ads/:adId/click', clickAd);

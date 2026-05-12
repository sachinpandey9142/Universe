import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { getPersonalizedFeed } from '../../controllers/personalization.controller';

export const personalizationRouter = Router();

personalizationRouter.get('/feed', authenticate(), getPersonalizedFeed);

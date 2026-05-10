import { Router } from 'express';
import { alerts } from '../../controllers/alert.controller';
import { authenticate } from '../../middleware/auth.middleware';

export const alertsRouter = Router();

alertsRouter.get('/', authenticate(), alerts);

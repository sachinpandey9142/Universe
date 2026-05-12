import { Router } from 'express';
import { alerts, markAlertRead, markAllAlertsRead } from '../../controllers/alert.controller';
import { authenticate } from '../../middleware/auth.middleware';

export const alertsRouter = Router();

alertsRouter.get('/', authenticate(), alerts);
alertsRouter.post('/read-all', authenticate(), markAllAlertsRead);
alertsRouter.post('/:id/read', authenticate(), markAlertRead);

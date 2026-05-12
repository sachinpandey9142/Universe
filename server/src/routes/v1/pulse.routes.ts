import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { engagementEventSchema } from '../../validators/engagement.validators';
import { getPulseDashboard, trackPulseEvent } from '../../controllers/pulse.controller';

export const pulseRouter = Router();

pulseRouter.get('/', authenticate(true), getPulseDashboard);
pulseRouter.post('/track', authenticate(), validate(engagementEventSchema), trackPulseEvent);

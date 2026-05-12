import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { engagementEventSchema } from '../../validators/engagement.validators';
import { trackEngagement } from '../../controllers/engagement.controller';

export const engagementRouter = Router();

engagementRouter.post('/track', authenticate(), validate(engagementEventSchema), trackEngagement);

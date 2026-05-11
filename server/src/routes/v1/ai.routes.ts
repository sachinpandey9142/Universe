import { Router } from 'express';
import { askAssistant } from '../../controllers/ai.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { z } from 'zod';

export const aiRouter = Router();

aiRouter.use(authenticate(true));

const askSchema = z.object({
  body: z.object({
    query: z.string().min(1).max(500),
    lat: z.number().optional(),
    lng: z.number().optional(),
  }),
});

aiRouter.post('/ask', validate(askSchema), askAssistant);

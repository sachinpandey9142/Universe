import { Router } from 'express';
import { getPotentialRoommates, swipeRoommate, createOrUpdateProfile } from '../../controllers/roommate.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { z } from 'zod';

export const roommateRouter = Router();

roommateRouter.use(authenticate(true));

const profileSchema = z.object({
  body: z.object({
    budgetMin: z.number().min(0),
    budgetMax: z.number().min(0),
    sleepSchedule: z.enum(['early-bird', 'night-owl', 'flexible']),
    cleanliness: z.enum(['neat-freak', 'moderate', 'messy']),
    smoking: z.enum(['non-smoker', 'smoker', 'outside-only']),
    drinking: z.enum(['non-drinker', 'socially', 'regularly']),
    diet: z.enum(['veg', 'non-veg', 'vegan', 'any']),
    lookingFor: z.enum(['roommate', 'room', 'both']),
    personalityTags: z.array(z.string()).max(10),
    bio: z.string().max(500).optional(),
  }),
});

roommateRouter.get('/', getPotentialRoommates);
roommateRouter.post('/swipe', swipeRoommate);
roommateRouter.post('/profile', validate(profileSchema), createOrUpdateProfile);

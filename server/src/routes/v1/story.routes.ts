import { Router } from 'express';
import { getCampusStories, createStory, viewStory, reactToStory } from '../../controllers/story.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { z } from 'zod';

export const storyRouter = Router();

storyRouter.use(authenticate(true));

const createStorySchema = z.object({
  body: z.object({
    mediaUrl: z.string().url(),
    mediaType: z.enum(['image', 'video']).default('image'),
    caption: z.string().max(100).optional(),
    type: z.enum(['moment', 'alert', 'event', 'meme', 'food']).default('moment'),
  }),
});

storyRouter.get('/', getCampusStories);
storyRouter.post('/', validate(createStorySchema), createStory);
storyRouter.post('/:storyId/view', viewStory);
storyRouter.post('/:storyId/react', reactToStory);

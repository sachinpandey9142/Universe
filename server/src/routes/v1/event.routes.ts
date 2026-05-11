import { Router } from 'express';
import { getCampusEvents, createEvent, rsvpEvent, getEvent } from '../../controllers/event.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { z } from 'zod';

export const eventRouter = Router();

eventRouter.use(authenticate(true));

const createEventSchema = z.object({
  body: z.object({
    title: z.string().min(3).max(200),
    description: z.string().min(10).max(2000),
    type: z.enum(['fest', 'hackathon', 'party', 'workshop', 'concert', 'sports', 'meetup', 'other']),
    coverImage: z.string().url().optional(),
    startDate: z.string().datetime(),
    endDate: z.string().datetime().optional(),
    location: z.object({
      type: z.literal('Point'),
      coordinates: z.tuple([z.number(), z.number()]),
    }),
    locationName: z.string().min(3),
    isTicketed: z.boolean().default(false),
    ticketPrice: z.number().optional(),
    maxAttendees: z.number().optional(),
  }),
});

eventRouter.get('/', getCampusEvents);
eventRouter.post('/', validate(createEventSchema), createEvent);
eventRouter.get('/:id', getEvent);
eventRouter.post('/:id/rsvp', rsvpEvent);

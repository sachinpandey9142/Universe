import { z } from 'zod';

export const createPostSchema = z.object({
  body: z.object({
    type: z.enum(['Hostel Review', 'Food Review', 'Rental Recommendation', 'Event Post', 'Scam Alert', 'General Social Post']),
    caption: z.string().min(8).max(1000),
    media: z.array(z.string().url()).default([]),
    priceLabel: z.string().max(64).optional(),
    distanceKm: z.number().nonnegative().optional(),
    tags: z.array(z.string()).default([]),
  }),
});

export const createCommentSchema = z.object({
  body: z.object({
    postId: z.string().min(1),
    body: z.string().min(1).max(500),
  }),
});

export const createMessageSchema = z.object({
  body: z.object({
    roomId: z.string().min(1),
    body: z.string().min(1).max(800),
  }),
});

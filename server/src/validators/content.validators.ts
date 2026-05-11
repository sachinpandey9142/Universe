import { z } from 'zod';

export const createPostSchema = z.object({
  body: z.object({
    type: z.enum(['Hostel Review', 'Food Review', 'Rental Recommendation', 'Event Post', 'Scam Alert', 'General Social Post']),
    caption: z.string().min(8).max(1000),
    media: z.array(z.string().url()).default([]),
    priceLabel: z.string().max(64).optional(),
    tags: z.array(z.string()).default([]),
    locationName: z.string().max(200).optional(),
    address: z.string().max(500).optional(),
    city: z.string().max(100).optional(),
    state: z.string().max(100).optional(),
    // GeoJSON location of the reviewed place
    latitude: z.number().min(-90).max(90).optional(),
    longitude: z.number().min(-180).max(180).optional(),
    distanceFromCampusKm: z.number().nonnegative().optional(),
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

import { z } from 'zod';

export const engagementEventSchema = z.object({
  body: z.object({
    eventType: z.enum(['view_post', 'view_reel', 'like', 'comment', 'save', 'share', 'search', 'join_community', 'visit_location', 'open_app', 'follow_creator']),
    entityType: z.string().max(40).optional(),
    entityId: z.string().max(120).optional(),
    category: z.string().max(60).optional(),
    watchTimeMs: z.number().min(0).max(60 * 60 * 1000).default(0),
    dwellTimeMs: z.number().min(0).max(60 * 60 * 1000).default(0),
    latitude: z.number().min(-90).max(90).optional(),
    longitude: z.number().min(-180).max(180).optional(),
    metadata: z.record(z.any()).optional(),
  }),
});

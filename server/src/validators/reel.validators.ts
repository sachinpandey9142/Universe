import { z } from 'zod';

export const createReelSchema = z.object({
  body: z.object({
    videoUrl: z.string().url(),
    thumbnail: z.string().url().optional(),
    caption: z.string().max(2200).default(''),
    hashtags: z.array(z.string().min(1).max(40)).max(12).default([]),
    locationName: z.string().max(200).optional(),
    latitude: z.number().min(-90).max(90).optional(),
    longitude: z.number().min(-180).max(180).optional(),
    music: z
      .object({
        title: z.string().max(120).optional(),
        artist: z.string().max(120).optional(),
        url: z.string().url().optional(),
      })
      .optional(),
    type: z.enum(['hostel-tour', 'food-review', 'campus-meme', 'event-clip', 'nightlife', 'study-tip', 'roommate-story', 'hackathon', 'daily-life']).default('daily-life'),
    interests: z.array(z.string().max(40)).max(10).default([]),
    allowComments: z.boolean().default(true),
    allowSharing: z.boolean().default(true),
    isPublic: z.boolean().default(true),
  }),
});

export const reelCommentSchema = z.object({
  body: z.object({
    body: z.string().min(1).max(500),
    parentId: z.string().optional(),
  }),
});

export const reelViewSchema = z.object({
  body: z.object({
    watchedMs: z.number().min(0).max(60 * 60 * 1000).default(0),
    completed: z.boolean().default(false),
    source: z.string().max(40).default('feed'),
    deviceId: z.string().max(120).optional(),
  }),
});

export const reelShareSchema = z.object({
  body: z.object({
    platform: z.string().max(40).default('in-app'),
    target: z.string().max(120).optional(),
  }),
});

export const reelReportSchema = z.object({
  body: z.object({
    category: z.enum(['spam', 'nsfw', 'abuse', 'misinformation', 'harassment', 'copyright', 'other']).default('other'),
    reason: z.string().min(5).max(500),
  }),
});

export const reelFollowSchema = z.object({
  body: z.object({
    creatorId: z.string().min(1),
  }),
});

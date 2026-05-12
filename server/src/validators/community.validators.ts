import { z } from 'zod';

export const createCommunitySchema = z.object({
  body: z.object({
    name: z.string().min(3).max(120),
    description: z.string().min(10).max(1000),
    category: z.string().min(2).max(50),
    privacyType: z.enum(['public', 'private', 'invite-only']).default('public'),
    tags: z.array(z.string().min(2).max(24)).max(12).default([]),
    rules: z.array(z.string().min(2).max(180)).max(10).default([]),
    avatar: z.string().url().optional(),
    banner: z.string().url().optional(),
    xpRequired: z.number().min(0).max(100000).default(10000),
    joinApprovalRequired: z.boolean().default(false),
    geoCampusRelation: z
      .object({
        type: z.literal('Point'),
        coordinates: z.tuple([z.number(), z.number()]),
      })
      .optional(),
  }),
});

export const joinCommunitySchema = z.object({
  body: z.object({
    inviteCode: z.string().optional(),
    message: z.string().max(280).optional(),
  }),
});

export const communityMessageSchema = z.object({
  body: z.object({
    channelId: z.string().min(1),
    content: z.string().min(1).max(4000),
    messageType: z.enum(['text', 'image', 'video', 'announcement', 'poll', 'event', 'system']).default('text'),
    attachments: z.array(z.object({ url: z.string().url(), type: z.enum(['image', 'video', 'file', 'link']).default('file'), name: z.string().optional() })).default([]),
    replyTo: z.string().optional(),
    mentions: z.array(z.string()).default([]),
  }),
});

export const createChannelSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(60),
    type: z.enum(['general', 'announcements', 'events', 'study-help', 'memes', 'marketplace', 'voice-ready']).default('general'),
    permissions: z
      .object({
        canSendMessages: z.array(z.enum(['owner', 'admin', 'moderator', 'member'])).default(['owner', 'admin', 'moderator', 'member']),
        canPinMessages: z.array(z.enum(['owner', 'admin', 'moderator'])).default(['owner', 'admin', 'moderator']),
      })
      .optional(),
  }),
});

export const moderationActionSchema = z.object({
  body: z.object({
    action: z.enum(['mute', 'kick', 'ban', 'delete-message', 'pin-message', 'unpin-message', 'approve-request', 'reject-request']),
    targetUserId: z.string().optional(),
    targetMessageId: z.string().optional(),
    requestId: z.string().optional(),
    reason: z.string().max(280).optional(),
    durationMinutes: z.number().min(1).max(60 * 24 * 365).optional(),
  }),
});

export const pinMessageSchema = z.object({
  body: z.object({
    pinned: z.boolean().default(true),
    reason: z.string().max(280).optional(),
  }),
});
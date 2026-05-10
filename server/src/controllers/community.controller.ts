import type { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { listCommunities, listMessages } from '../services/community.service';
import { MessageModel } from '../models/Message';
import type { AuthenticatedRequest } from '../middleware/auth.middleware';

export const communities = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const items = await listCommunities();
  res.json({
    communities: items.map((item: any) => ({
      id: item._id.toString(),
      name: item.name,
      university: item.universityId?.toString(),
      memberCount: item.members?.length || 0,
      description: item.description,
      avatar: item.imageUrl,
      latestMessage: item.latestMessage,
    })),
  });
});

export const messages = asyncHandler(async (req: Request, res: Response) => {
  const roomId = String(req.params.roomId);
  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 30);
  const items = await listMessages(roomId, page, limit);

  const total = await MessageModel.countDocuments({ roomId });

  res.json({
    messages: items.map((item: any) => ({
      id: item._id.toString(),
      sender: {
        id: item.senderId?._id?.toString() || item.senderId,
        username: item.senderId?.username,
        avatar: item.senderId?.avatarUrl,
      },
      body: item.body,
      timestamp: item.createdAt,
    })),
    pagination: {
      page,
      limit,
      total,
      hasMore: page * limit < total,
    },
  });
});

export const sendMessage = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const message = await MessageModel.create({
    roomId: req.body.roomId,
    senderId: userId,
    body: req.body.body,
  });

  res.status(201).json({
    id: message._id.toString(),
    body: message.body,
    timestamp: message.createdAt,
  });
});

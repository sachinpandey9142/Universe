import type { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { NotificationModel } from '../models/Notification';
import type { AuthenticatedRequest } from '../middleware/auth.middleware';

export const alerts = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 15);

  const items = await NotificationModel.find({ userId })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .populate('actorId', 'username avatarUrl')
    .lean();

  const total = await NotificationModel.countDocuments({ userId });

  res.json({
    alerts: items.map((item: any) => ({
      id: item._id.toString(),
      type: item.type,
      title: item.title,
      body: item.body,
      actor: item.actorId ? {
        id: item.actorId._id?.toString(),
        username: item.actorId.username,
        avatar: item.actorId.avatarUrl,
      } : undefined,
      actionUrl: item.actionUrl,
      read: item.read,
      createdAt: item.createdAt,
    })),
    pagination: {
      page,
      limit,
      total,
      hasMore: page * limit < total,
    },
  });
});

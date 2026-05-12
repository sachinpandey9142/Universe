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

  const items = await NotificationModel.find({ recipientId: userId })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .populate('senderId', 'username avatarUrl')
    .lean();

  const total = await NotificationModel.countDocuments({ recipientId: userId });

  res.json({
    alerts: items.map((item: any) => ({
      id: item._id.toString(),
      type: item.type,
      title: item.title,
      body: item.body,
      actor: item.senderId ? {
        id: item.senderId._id?.toString(),
        username: item.senderId.username,
        avatar: item.senderId.avatarUrl,
      } : undefined,
      actionUrl: item.data?.actionUrl,
      read: item.isRead,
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

export const markAlertRead = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { id } = req.params;
  const item = await NotificationModel.findOneAndUpdate(
    { _id: id, recipientId: userId },
    { $set: { isRead: true } },
    { new: true }
  );

  if (!item) {
    return res.status(404).json({ error: 'Notification not found' });
  }

  res.json({ success: true, id: item._id.toString(), read: item.isRead });
});

export const markAllAlertsRead = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const result = await NotificationModel.updateMany(
    { recipientId: userId, isRead: false },
    { $set: { isRead: true } }
  );

  res.json({ success: true, updated: result.modifiedCount });
});

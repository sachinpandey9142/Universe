import type { Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import type { AuthenticatedRequest } from '../middleware/auth.middleware';
import { AppError } from '../utils/AppError';
import { buildPersonalizedCampusFeed } from '../services/personalization.engine';

export const getPersonalizedFeed = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  const universityId = req.user?.universityId;
  if (!userId) throw new AppError('Unauthorized', 401);

  const latitude = req.query.lat ? Number(req.query.lat) : undefined;
  const longitude = req.query.lng ? Number(req.query.lng) : undefined;
  const feed = await buildPersonalizedCampusFeed({ userId, universityId, latitude, longitude, limit: Number(req.query.limit ?? 8) });
  res.json({ success: true, data: feed });
});

import type { Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import type { AuthenticatedRequest } from '../middleware/auth.middleware';
import { AppError } from '../utils/AppError';
import { getCampusPulse } from '../services/pulse.service';
import { trackEngagementEvent } from '../services/engagement.service';

export const getPulseDashboard = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  const universityId = req.user?.universityId;
  if (!universityId) throw new AppError('University context required', 400);

  const latitude = req.query.lat ? Number(req.query.lat) : undefined;
  const longitude = req.query.lng ? Number(req.query.lng) : undefined;

  const pulse = await getCampusPulse({ universityId, latitude, longitude, userId });
  res.json({ success: true, data: pulse });
});

export const trackPulseEvent = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  const universityId = req.user?.universityId;
  if (!userId) throw new AppError('Unauthorized', 401);

  const activity = await trackEngagementEvent({
    userId,
    universityId,
    eventType: req.body.eventType,
    entityType: req.body.entityType,
    entityId: req.body.entityId,
    category: req.body.category,
    watchTimeMs: req.body.watchTimeMs,
    dwellTimeMs: req.body.dwellTimeMs,
    latitude: req.body.latitude,
    longitude: req.body.longitude,
    metadata: req.body.metadata,
  });

  res.status(201).json({ success: true, id: String(activity._id) });
});

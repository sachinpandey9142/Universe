import { UserActivityModel } from '../models/UserActivity';
import { UserModel } from '../models/User';

interface TrackEngagementInput {
  userId: string;
  universityId?: string;
  eventType: 'view_post' | 'view_reel' | 'like' | 'comment' | 'save' | 'share' | 'search' | 'join_community' | 'visit_location' | 'open_app' | 'follow_creator';
  entityType?: string;
  entityId?: string;
  category?: string;
  watchTimeMs?: number;
  dwellTimeMs?: number;
  latitude?: number;
  longitude?: number;
  metadata?: Record<string, any>;
}

export async function trackEngagementEvent(input: TrackEngagementInput) {
  const location = input.latitude !== undefined && input.longitude !== undefined
    ? { type: 'Point' as const, coordinates: [input.longitude, input.latitude] as [number, number] }
    : undefined;

  const activity = await UserActivityModel.create({
    userId: input.userId,
    universityId: input.universityId,
    eventType: input.eventType,
    entityType: input.entityType ?? '',
    entityId: input.entityId ?? '',
    category: input.category ?? '',
    watchTimeMs: input.watchTimeMs ?? 0,
    dwellTimeMs: input.dwellTimeMs ?? 0,
    location,
    metadata: input.metadata ?? {},
  });

  if (input.eventType === 'like' || input.eventType === 'save' || input.eventType === 'follow_creator') {
    await UserModel.findByIdAndUpdate(input.userId, { $inc: { xp: 1 } });
  }

  return activity;
}

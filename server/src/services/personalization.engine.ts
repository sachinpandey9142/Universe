import { PostModel } from '../models/Post';
import { ReelModel } from '../models/Reel';
import { CommunityModel } from '../models/Community';
import { EventModel } from '../models/Event';
import { HostelModel } from '../models/Hostel';
import { FoodPlaceModel } from '../models/FoodPlace';
import { UserModel } from '../models/User';
import { UserActivityModel } from '../models/UserActivity';
import { getRecommendedReels } from './reelsRecommendation.engine';

export interface PersonalizedFeedContext {
  universityId?: string;
  userId?: string;
  latitude?: number;
  longitude?: number;
  limit?: number;
}

function uniqueById(items: any[]) {
  const seen = new Set<string>();
  return items.filter((item) => {
    const id = String(item.id ?? item._id ?? item.userId ?? item.creatorId);
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}

export async function buildPersonalizedCampusFeed(context: PersonalizedFeedContext) {
  const limit = context.limit ?? 8;
  const [reels, communities, users] = await Promise.all([
    getRecommendedReels({ ...context, limit: limit * 2 }),
    CommunityModel.find({ searchable: true, ...(context.universityId ? { university: context.universityId } : {}) })
      .sort({ activityScore: -1, memberCount: -1 })
      .limit(limit * 2)
      .lean(),
    UserModel.find(context.universityId ? { universityId: context.universityId } : {})
      .sort({ credibilityScore: -1, xp: -1 })
      .limit(limit * 2)
      .lean(),
  ]);

  const recentActivities = context.userId
    ? await UserActivityModel.find({ userId: context.userId }).sort({ createdAt: -1 }).limit(100).lean()
    : [];

  const interestSignals = new Set<string>();
  for (const activity of recentActivities) {
    if (activity.category) interestSignals.add(String(activity.category).toLowerCase());
    if (activity.entityType) interestSignals.add(String(activity.entityType).toLowerCase());
  }

  const postsQuery: any = { };
  if (context.universityId) postsQuery.universityId = context.universityId;
  const posts = await PostModel.find(postsQuery)
    .sort({ trustScore: -1, hypeCount: -1, createdAt: -1 })
    .limit(limit * 2)
    .populate('authorId', 'username fullName avatarUrl level credibilityScore badges universityShortName universityName')
    .lean();

  const events = await EventModel.find({
    ...(context.universityId ? { universityId: context.universityId } : {}),
    status: { $in: ['upcoming', 'ongoing'] },
    startDate: { $gte: new Date(Date.now() - 1000 * 60 * 60 * 24) },
  })
    .sort({ startDate: 1, attendees: -1 })
    .limit(limit * 2)
    .populate('organizerId', 'username fullName avatarUrl level credibilityScore badges')
    .lean();

  const hostels = await HostelModel.find(context.universityId ? { universityId: context.universityId } : {})
    .sort({ verifiedStay: -1, safetyScore: -1, distanceFromCampusKm: 1 })
    .limit(limit)
    .lean();

  const foodPlaces = await FoodPlaceModel.find(context.universityId ? { universityId: context.universityId } : {})
    .sort({ lateNight: -1, tasteRating: -1, crowdedness: 1 })
    .limit(limit)
    .lean();

  const creators = uniqueById([
    ...reels.map((reel: any) => ({ id: String(reel.creatorId?._id ?? reel.creatorId), username: reel.creatorId?.username, avatarUrl: reel.creatorId?.avatarUrl, level: reel.creatorId?.level, credibilityScore: reel.creatorId?.credibilityScore, source: 'reel' })),
    ...posts.map((post: any) => ({ id: String(post.authorId?._id ?? post.authorId), username: post.authorId?.username, avatarUrl: post.authorId?.avatarUrl, level: post.authorId?.level, credibilityScore: post.authorId?.credibilityScore, source: 'post' })),
    ...users.map((user: any) => ({ id: String(user._id), username: user.username, avatarUrl: user.avatarUrl, level: user.level, credibilityScore: user.credibilityScore, source: 'profile' })),
  ]).slice(0, limit);

  return {
    reels: reels.slice(0, limit).map((reel: any) => ({
      id: String(reel._id),
      creator: reel.creatorId,
      caption: reel.caption,
      videoUrl: reel.videoUrl,
      thumbnail: reel.thumbnail,
      hashtags: reel.hashtags ?? [],
      music: reel.music,
      likes: reel.likes ?? 0,
      comments: reel.comments ?? 0,
      shares: reel.shares ?? 0,
      saves: reel.saves ?? 0,
      views: reel.views ?? 0,
      watchTimeMs: reel.watchTimeMs ?? 0,
      completionRate: reel.completionRate ?? 0,
      score: reel.recommendationScore ?? reel.engagementScore ?? 0,
      type: reel.type,
      locationName: reel.locationName,
      createdAt: reel.createdAt,
    })),
    communities: communities.slice(0, limit).map((community: any) => ({
      id: String(community._id),
      slug: community.slug,
      name: community.name,
      description: community.description,
      avatar: community.avatar,
      banner: community.banner,
      memberCount: community.memberCount ?? 0,
      activityScore: community.activityScore ?? 0,
      category: community.category,
    })),
    posts: posts.slice(0, limit).map((post: any) => ({
      id: String(post._id),
      caption: post.caption,
      type: post.type,
      media: post.media ?? [],
      author: post.authorId,
      hypeCount: post.hypeCount ?? 0,
      commentCount: post.commentCount ?? 0,
      saveCount: post.saveCount ?? 0,
      trustScore: post.trustScore ?? 0,
      locationName: post.locationName,
      createdAt: post.createdAt,
    })),
    events: events.slice(0, limit).map((event: any) => ({
      id: String(event._id),
      title: event.title,
      description: event.description,
      type: event.type,
      coverImage: event.coverImage,
      startDate: event.startDate,
      locationName: event.locationName,
      attendeeCount: event.attendees?.length ?? 0,
      organizer: event.organizerId,
    })),
    hostels: hostels.slice(0, limit).map((hostel: any) => ({
      id: String(hostel._id),
      title: hostel.title,
      rentMonthly: hostel.rentMonthly,
      safetyScore: hostel.safetyScore ?? 0,
      foodQuality: hostel.foodQuality ?? 0,
      distanceFromCampusKm: hostel.distanceFromCampusKm ?? 0,
      media: hostel.media ?? [],
    })),
    foodPlaces: foodPlaces.slice(0, limit).map((food: any) => ({
      id: String(food._id),
      title: food.title,
      category: food.category,
      tasteRating: food.tasteRating ?? 0,
      hygieneScore: food.hygieneScore ?? 0,
      lateNight: food.lateNight ?? false,
      distanceFromCampusKm: food.distanceFromCampusKm ?? 0,
      media: food.media ?? [],
    })),
    creators,
    interestSignals: Array.from(interestSignals).slice(0, 12),
  };
}

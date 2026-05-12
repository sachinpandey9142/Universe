import mongoose from 'mongoose';
import { PostModel } from '../models/Post';
import { ReelModel } from '../models/Reel';
import { CommunityModel } from '../models/Community';
import { EventModel } from '../models/Event';
import { FoodPlaceModel } from '../models/FoodPlace';
import { HostelModel } from '../models/Hostel';
import { UserActivityModel } from '../models/UserActivity';
import { UserModel } from '../models/User';
import { redis } from '../config/redis';
import { getRecommendedReels } from './reelsRecommendation.engine';

interface PulseParams {
  universityId?: string;
  latitude?: number;
  longitude?: number;
  userId?: string;
}

function cacheKey(params: PulseParams) {
  const bucket = Math.floor(Date.now() / (1000 * 60 * 5));
  return `pulse:${params.universityId ?? 'global'}:${Math.round((params.latitude ?? 0) * 10)}:${Math.round((params.longitude ?? 0) * 10)}:${bucket}`;
}

function nowMinutes() {
  const date = new Date();
  return date.getHours() * 60 + date.getMinutes();
}

function isLateNight() {
  const minutes = nowMinutes();
  return minutes >= 22 * 60 || minutes < 5 * 60;
}

async function getLiveCampusStats(universityId?: string, latitude?: number, longitude?: number) {
  const windowStart = new Date(Date.now() - 1000 * 60 * 60);
  const activityFilter: any = { createdAt: { $gte: windowStart } };
  if (universityId) activityFilter.universityId = universityId;

  const [activeStudents, trendingZones, movementClusters] = await Promise.all([
    UserActivityModel.countDocuments({ ...activityFilter, eventType: { $in: ['view_post', 'view_reel', 'open_app', 'search'] } }),
    UserActivityModel.aggregate([
      { $match: { ...activityFilter, eventType: 'visit_location', location: { $exists: true } } },
      {
        $group: {
          _id: {
            lat: { $round: [{ $arrayElemAt: ['$location.coordinates', 1] }, 2] },
            lng: { $round: [{ $arrayElemAt: ['$location.coordinates', 0] }, 2] },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]),
    UserActivityModel.aggregate([
      { $match: { ...activityFilter, eventType: 'visit_location', location: { $exists: true } } },
      {
        $group: {
          _id: '$userId',
          count: { $sum: 1 },
          lastLocation: { $last: '$location' },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 6 },
    ]),
  ]);

  const nearbyStudentCount = latitude !== undefined && longitude !== undefined
    ? await UserActivityModel.countDocuments({
        ...activityFilter,
        eventType: 'visit_location',
        location: {
          $geoWithin: {
            $centerSphere: [[longitude, latitude], 0.01],
          },
        },
      })
    : activeStudents;

  return {
    activeStudents,
    nearbyStudentCount,
    trendingZones: trendingZones.map((zone: any) => ({
      label: `Lat ${zone._id.lat}, Lng ${zone._id.lng}`,
      count: zone.count,
      coordinates: [zone._id.lng, zone._id.lat],
    })),
    movementClusters: movementClusters.map((cluster: any) => ({
      userId: String(cluster._id),
      count: cluster.count,
      lastLocation: cluster.lastLocation,
    })),
  };
}

async function getHotCreators(universityId?: string) {
  const reels = await ReelModel.aggregate([
    { $match: { status: 'published', ...(universityId ? { universityId: new mongoose.Types.ObjectId(universityId) } : {}) } },
    {
      $group: {
        _id: '$creatorId',
        reels: { $sum: 1 },
        likes: { $sum: '$likes' },
        comments: { $sum: '$comments' },
        shares: { $sum: '$shares' },
        saves: { $sum: '$saves' },
        watchTimeMs: { $sum: '$watchTimeMs' },
        engagementScore: { $sum: '$engagementScore' },
      },
    },
    { $sort: { engagementScore: -1, watchTimeMs: -1 } },
    { $limit: 6 },
  ]);

  const creatorIds = reels.map((item: any) => item._id);
  const users = await UserModel.find({ _id: { $in: creatorIds } }).select('username fullName avatarUrl level badges credibilityScore xp universityShortName universityName').lean();
  const userMap = new Map(users.map((user: any) => [String(user._id), user]));

  return reels.map((item: any) => {
    const user = userMap.get(String(item._id));
    return {
      id: String(item._id),
      username: user?.username,
      fullName: user?.fullName,
      avatarUrl: user?.avatarUrl,
      level: user?.level,
      badges: user?.badges ?? [],
      credibilityScore: user?.credibilityScore ?? 0,
      xp: user?.xp ?? 0,
      reels: item.reels,
      likes: item.likes,
      comments: item.comments,
      shares: item.shares,
      saves: item.saves,
      watchTimeMs: item.watchTimeMs,
      engagementScore: item.engagementScore,
    };
  });
}

export async function getCampusPulse(params: PulseParams) {
  const key = cacheKey(params);
  if (redis) {
    const cached = await redis.get(key);
    if (cached) return JSON.parse(cached);
  }

  const [reels, communities, events, foodPlaces, hostels, posts, liveStats, creators] = await Promise.all([
    getRecommendedReels({ universityId: params.universityId, userId: params.userId, latitude: params.latitude, longitude: params.longitude, limit: 8 }),
    CommunityModel.find({ searchable: true, ...(params.universityId ? { university: params.universityId } : {}) })
      .sort({ activityScore: -1, memberCount: -1 })
      .limit(8)
      .lean(),
    EventModel.find({
      ...(params.universityId ? { universityId: params.universityId } : {}),
      status: { $in: ['upcoming', 'ongoing'] },
      startDate: { $gte: new Date(Date.now() - 1000 * 60 * 60 * 24) },
    })
      .sort({ startDate: 1, attendees: -1 })
      .limit(8)
      .lean(),
    FoodPlaceModel.find(params.universityId ? { universityId: params.universityId } : {})
      .sort({ lateNight: -1, tasteRating: -1, crowdedness: 1 })
      .limit(8)
      .lean(),
    HostelModel.find(params.universityId ? { universityId: params.universityId } : {})
      .sort({ verifiedStay: -1, safetyScore: -1, distanceFromCampusKm: 1 })
      .limit(8)
      .lean(),
    PostModel.find(params.universityId ? { universityId: params.universityId } : {})
      .sort({ hypeCount: -1, commentCount: -1, saveCount: -1, createdAt: -1 })
      .limit(8)
      .populate('authorId', 'username fullName avatarUrl level credibilityScore badges universityShortName universityName')
      .lean(),
    getLiveCampusStats(params.universityId, params.latitude, params.longitude),
    getHotCreators(params.universityId),
  ]);

  const pulse = {
    generatedAt: new Date().toISOString(),
    timeOfDay: isLateNight() ? 'night' : nowMinutes() < 12 * 60 ? 'day' : nowMinutes() < 18 * 60 ? 'evening' : 'night',
    trendingPosts: posts.map((post: any) => ({
      id: String(post._id),
      caption: post.caption,
      type: post.type,
      media: post.media ?? [],
      author: post.authorId,
      hypeCount: post.hypeCount ?? 0,
      commentCount: post.commentCount ?? 0,
      saveCount: post.saveCount ?? 0,
      createdAt: post.createdAt,
    })),
    trendingReels: reels.map((reel: any) => ({
      id: String(reel.id),
      creator: reel.creator,
      caption: reel.caption,
      videoUrl: reel.videoUrl,
      thumbnail: reel.thumbnail,
      likes: reel.likes,
      comments: reel.comments,
      shares: reel.shares,
      saves: reel.saves,
      watchTimeMs: reel.watchTimeMs,
      completionRate: reel.completionRate,
      score: reel.score,
      type: reel.type,
      locationName: reel.locationName,
      createdAt: reel.createdAt,
    })),
    activeCommunities: communities.map((community: any) => ({
      id: String(community._id),
      slug: community.slug,
      name: community.name,
      description: community.description,
      avatar: community.avatar,
      memberCount: community.memberCount ?? 0,
      activityScore: community.activityScore ?? 0,
      category: community.category,
    })),
    hotEvents: events.map((event: any) => ({
      id: String(event._id),
      title: event.title,
      type: event.type,
      startDate: event.startDate,
      locationName: event.locationName,
      attendeeCount: event.attendees?.length ?? 0,
      coverImage: event.coverImage,
    })),
    viralFoodPlaces: foodPlaces.map((food: any) => ({
      id: String(food._id),
      title: food.title,
      category: food.category,
      tasteRating: food.tasteRating ?? 0,
      hygieneScore: food.hygieneScore ?? 0,
      lateNight: food.lateNight ?? false,
      crowdedness: food.crowdedness ?? 0,
      media: food.media ?? [],
    })),
    activeHostels: hostels.map((hostel: any) => ({
      id: String(hostel._id),
      title: hostel.title,
      rentMonthly: hostel.rentMonthly,
      safetyScore: hostel.safetyScore ?? 0,
      foodQuality: hostel.foodQuality ?? 0,
      verifiedStay: hostel.verifiedStay ?? false,
      media: hostel.media ?? [],
    })),
    liveStats,
    creators,
  };

  if (redis) {
    await redis.set(key, JSON.stringify(pulse), 'EX', 60 * 5);
  }

  return pulse;
}

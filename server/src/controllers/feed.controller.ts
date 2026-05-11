import type { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { getFeedPage, getTrendingFoodPlaces, getTrendingHostels, listUniversities } from '../services/feed.service';
import { PostModel } from '../models/Post';
import { CommentModel } from '../models/Comment';
import { XpTransactionModel } from '../models/XpTransaction';
import { UserModel } from '../models/User';
import { AppError } from '../utils/AppError';
import type { AuthenticatedRequest } from '../middleware/auth.middleware';
import { formatDistance, getNearbyLabel } from '../utils/feedRanking.util';
import { evaluateUserTrustScore } from '../utils/trust.engine';
import { getRecommendations as fetchRecommendations } from '../utils/recommendation.engine';

export const feed = asyncHandler(async (req: Request, res: Response) => {
  const page = Number(req.query.page ?? 1);
  const limit = Math.min(Number(req.query.limit ?? 10), 50);
  const latitude = req.query.lat ? parseFloat(String(req.query.lat)) : undefined;
  const longitude = req.query.lng ? parseFloat(String(req.query.lng)) : undefined;
  const radiusKm = req.query.radius ? parseFloat(String(req.query.radius)) : 15;
  const category = req.query.category ? String(req.query.category) : undefined;
  const universityId = req.query.universityId ? String(req.query.universityId) : undefined;

  const { posts, total } = await getFeedPage({
    universityId,
    latitude,
    longitude,
    radiusKm,
    category,
    page,
    limit,
  });

  res.json({
    posts,
    pagination: {
      page,
      limit,
      total,
      hasMore: page * limit < total,
    },
    meta: {
      locationEnabled: latitude !== undefined && longitude !== undefined,
      radiusKm,
    },
  });
});

export const trendingHostels = asyncHandler(async (req: Request, res: Response) => {
  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 10);
  const latitude = req.query.lat ? parseFloat(String(req.query.lat)) : undefined;
  const longitude = req.query.lng ? parseFloat(String(req.query.lng)) : undefined;

  const items = await getTrendingHostels(undefined, longitude, latitude);

  res.json({
    posts: items.slice((page - 1) * limit, page * limit).map((item: any) => ({
      id: item._id.toString(),
      title: item.title,
      type: 'Hostel Review',
      rentMonthly: item.rentMonthly,
      distanceKm: item.distanceFromCampusKm ?? (item.distanceMeters ? item.distanceMeters / 1000 : 0),
      distanceLabel: formatDistance(item.distanceFromCampusKm ?? 0, item.universityName),
      media: item.media ?? [],
      safetyScore: item.safetyScore,
      verifiedStay: item.verifiedStay,
      city: item.city,
      hypeCount: item.safetyScore ?? 0,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    })),
    pagination: { page, limit, total: items.length, hasMore: page * limit < items.length },
  });
});

export const trendingFoodPlaces = asyncHandler(async (req: Request, res: Response) => {
  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 10);
  const latitude = req.query.lat ? parseFloat(String(req.query.lat)) : undefined;
  const longitude = req.query.lng ? parseFloat(String(req.query.lng)) : undefined;

  const items = await getTrendingFoodPlaces(undefined, longitude, latitude);

  res.json({
    posts: items.slice((page - 1) * limit, page * limit).map((item: any) => ({
      id: item._id.toString(),
      title: item.title,
      type: 'Food Review',
      distanceKm: item.distanceFromCampusKm ?? (item.distanceMeters ? item.distanceMeters / 1000 : 0),
      distanceLabel: formatDistance(item.distanceFromCampusKm ?? 0, item.universityName),
      media: item.media ?? [],
      tasteRating: item.tasteRating,
      hygieneScore: item.hygieneScore,
      lateNight: item.lateNight,
      verifiedReview: item.verifiedReview,
      city: item.city,
      hypeCount: item.tasteRating ?? 0,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    })),
    pagination: { page, limit, total: items.length, hasMore: page * limit < items.length },
  });
});

export const universities = asyncHandler(async (_req: Request, res: Response) => {
  const items = await listUniversities();
  res.json({
    universities: items.map((u: any) => ({
      id: u._id.toString(),
      name: u.name,
      shortName: u.shortName,
      city: u.city,
      state: u.state,
      country: u.country,
      latitude: u.location?.coordinates?.[1],
      longitude: u.location?.coordinates?.[0],
      verified: u.verified,
    })),
  });
});

export const getRecommendations = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.sub;
  if (!userId) throw new AppError('Unauthorized', 401);

  const user = await UserModel.findById(userId);
  if (!user || !user.campusLocation) throw new AppError('User campus location not found', 404);

  const latitude = parseFloat(String(req.query.lat)) || user.campusLocation.coordinates[1];
  const longitude = parseFloat(String(req.query.lng)) || user.campusLocation.coordinates[0];
  const radiusKm = req.query.radius ? parseFloat(String(req.query.radius)) : 10;

  const recommendations = await fetchRecommendations({
    universityId: String(user.universityId),
    latitude,
    longitude,
    userId,
    radiusKm,
  });

  res.json(recommendations);
});

export const createPost = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.sub;
  if (!userId) throw new AppError('Unauthorized', 401);

  const user = await UserModel.findById(userId);
  if (!user) throw new AppError('User not found', 404);

  // Build location object from request or fall back to campus location
  const hasCoords = req.body.latitude !== undefined && req.body.longitude !== undefined;
  const locationObj = hasCoords
    ? { type: 'Point', coordinates: [parseFloat(req.body.longitude), parseFloat(req.body.latitude)] }
    : user.campusLocation;

  const post = await PostModel.create({
    authorId: userId,
    universityId: user.universityId,
    universityName: user.universityName,
    type: req.body.type,
    caption: req.body.caption,
    media: req.body.media ?? [],
    tags: req.body.tags ?? [],
    priceLabel: req.body.priceLabel ?? '',
    location: locationObj,
    locationName: req.body.locationName ?? '',
    address: req.body.address ?? '',
    city: req.body.city ?? user.city ?? '',
    state: req.body.state ?? user.state ?? '',
    nearbyUniversity: user.universityName ?? '',
    distanceFromCampusKm: req.body.distanceFromCampusKm ?? 0,
  });

  // Award XP for posting
  await XpTransactionModel.create({
    userId,
    reason: 'Created new post',
    amount: 50,
    sourceType: 'listing',
    relatedEntityId: String(post._id),
  });

  // Evaluate trust
  await evaluateUserTrustScore(userId);

  // Emit real-time event
  const io = req.app.get('io');
  if (io) {
    io.to(`campus:${user.universityId}`).emit('campus:new-post', {
      id: post._id.toString(),
      type: post.type,
      caption: post.caption,
      authorId: userId,
      createdAt: post.createdAt,
    });
  }

  res.status(201).json({
    id: post._id.toString(),
    type: post.type,
    caption: post.caption,
    media: post.media,
    city: post.city,
    nearbyUniversity: post.nearbyUniversity,
    createdAt: post.createdAt,
  });
});

export const createComment = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.sub;
  if (!userId) throw new AppError('Unauthorized', 401);

  const comment = await CommentModel.create({
    postId: req.body.postId,
    authorId: userId,
    body: req.body.body,
  });

  await PostModel.findByIdAndUpdate(req.body.postId, { $inc: { commentCount: 1 } });
  
  // Emit event
  const io = req.app.get('io');
  if (io) {
    const post = await PostModel.findById(req.body.postId);
    if (post) {
      io.to(`campus:${post.universityId}`).emit('campus:post-activity', {
        postId: post._id.toString(),
        activityType: 'comment',
        count: (post.commentCount || 0) + 1
      });
    }
  }

  // Trust eval
  await evaluateUserTrustScore(userId);

  res.status(201).json({
    id: comment._id.toString(),
    postId: comment.postId.toString(),
    body: comment.body,
    createdAt: comment.createdAt,
  });
});

export const hypePost = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { postId } = req.params;
  const updatedPost = await PostModel.findByIdAndUpdate(postId, { $inc: { hypeCount: 1 } }, { new: true });
  
  const io = req.app.get('io');
  if (io && updatedPost) {
    io.to(`campus:${updatedPost.universityId}`).emit('campus:post-activity', {
      postId: updatedPost._id.toString(),
      activityType: 'hype',
      count: updatedPost.hypeCount
    });
  }

  res.json({ success: true });
});

export const savePost = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { postId } = req.params;
  const userId = req.user?.sub;
  if (!userId) throw new AppError('Unauthorized', 401);

  await PostModel.findByIdAndUpdate(postId, { $inc: { saveCount: 1 } });
  res.json({ success: true });
});

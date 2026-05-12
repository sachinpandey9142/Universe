import type { Response } from 'express';
import mongoose from 'mongoose';
import { asyncHandler } from '../utils/asyncHandler';
import type { AuthenticatedRequest } from '../middleware/auth.middleware';
import { AppError } from '../utils/AppError';
import { UserModel } from '../models/User';
import { ReelModel } from '../models/Reel';
import { ReelLikeModel } from '../models/ReelLike';
import { ReelCommentModel } from '../models/ReelComment';
import { ReelSaveModel } from '../models/ReelSave';
import { ReelViewModel } from '../models/ReelView';
import { ReelShareModel } from '../models/ReelShare';
import { CreatorFollowModel } from '../models/CreatorFollow';
import { ReelReportModel } from '../models/ReelReport';
import { NotificationModel } from '../models/Notification';
import { getRecommendedReels } from '../services/reelsRecommendation.engine';
import { trackEngagementEvent } from '../services/engagement.service';

const BAD_WORDS = ['spam', 'scam', 'porn', 'hate', 'abuse', 'nsfw', 'viagra'];

function hasModerationRisk(text: string) {
  const lower = text.toLowerCase();
  return BAD_WORDS.some((word) => lower.includes(word));
}

function serializeCreator(creator: any) {
  if (!creator) return null;
  return {
    id: String(creator._id ?? creator.id ?? ''),
    username: creator.username,
    fullName: creator.fullName,
    avatarUrl: creator.avatarUrl,
    level: creator.level,
    credibilityScore: creator.credibilityScore,
    badges: creator.badges ?? [],
    universityShortName: creator.universityShortName,
    universityName: creator.universityName,
  };
}

function serializeReel(reel: any, viewerId?: string) {
  const creator = reel.creatorId ?? reel.creator;
  return {
    id: String(reel._id ?? reel.id),
    creator: serializeCreator(creator),
    universityId: String(reel.universityId ?? ''),
    caption: reel.caption,
    hashtags: reel.hashtags ?? [],
    videoUrl: reel.videoUrl,
    thumbnail: reel.thumbnail,
    music: reel.music ?? null,
    type: reel.type,
    locationName: reel.locationName,
    likes: reel.likes ?? 0,
    comments: reel.comments ?? 0,
    shares: reel.shares ?? 0,
    saves: reel.saves ?? 0,
    views: reel.views ?? 0,
    watchTimeMs: reel.watchTimeMs ?? 0,
    completionRate: reel.completionRate ?? 0,
    engagementScore: reel.engagementScore ?? 0,
    recommendationScore: reel.recommendationScore ?? reel.engagementScore ?? 0,
    createdAt: reel.createdAt,
    updatedAt: reel.updatedAt,
    isLiked: viewerId ? Boolean(reel.viewerHasLiked) : false,
    isSaved: viewerId ? Boolean(reel.viewerHasSaved) : false,
  };
}

async function getReelById(identifier: string) {
  const isObjectId = mongoose.Types.ObjectId.isValid(identifier);
  return ReelModel.findOne(isObjectId ? { $or: [{ _id: identifier }, { videoUrl: identifier }] } : { videoUrl: identifier })
    .populate('creatorId', 'username fullName avatarUrl level credibilityScore badges universityShortName universityName')
    .lean();
}

async function updateEngagementScore(reelId: mongoose.Types.ObjectId | string) {
  const reel = await ReelModel.findById(reelId);
  if (!reel) return;
  const score = (reel.views ?? 0) * 0.15 + (reel.likes ?? 0) * 1.4 + (reel.comments ?? 0) * 1.8 + (reel.shares ?? 0) * 2.2 + (reel.saves ?? 0) * 2.5 + (reel.watchTimeMs ?? 0) / 120000;
  reel.engagementScore = Number(score.toFixed(2));
  reel.completionRate = reel.views > 0 ? Math.min(100, Math.round(((reel.watchTimeMs / Math.max(reel.views, 1)) / 30000) * 100)) : 0;
  await reel.save();
}

export const getReelsFeed = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  const universityId = req.user?.universityId;
  const latitude = req.query.lat ? Number(req.query.lat) : undefined;
  const longitude = req.query.lng ? Number(req.query.lng) : undefined;
  const limit = Math.min(Number(req.query.limit ?? 12), 30);

  const reels = await getRecommendedReels({
    userId,
    universityId,
    latitude,
    longitude,
    limit,
  });

  const viewerLikes = userId
    ? await ReelLikeModel.find({ userId, reelId: { $in: reels.map((reel) => reel._id) } }).lean()
    : [];
  const viewerSaves = userId
    ? await ReelSaveModel.find({ userId, reelId: { $in: reels.map((reel) => reel._id) } }).lean()
    : [];

  const likedIds = new Set(viewerLikes.map((like) => String(like.reelId)));
  const savedIds = new Set(viewerSaves.map((save) => String(save.reelId)));

  res.json({
    reels: reels.map((reel: any) => serializeReel({ ...reel, viewerHasLiked: likedIds.has(String(reel._id)), viewerHasSaved: savedIds.has(String(reel._id)) }, userId)),
    pagination: { page: 1, limit, total: reels.length, hasMore: reels.length === limit },
  });
});

export const createReel = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  if (!userId) throw new AppError('Unauthorized', 401);

  const creator = await UserModel.findById(userId);
  if (!creator) throw new AppError('Creator not found', 404);

  const { videoUrl, thumbnail, caption, hashtags, locationName, latitude, longitude, music, type, interests, allowComments, allowSharing, isPublic } = req.body;
  if (hasModerationRisk(`${caption ?? ''} ${(hashtags ?? []).join(' ')}`)) {
    throw new AppError('Reel content contains prohibited language', 400);
  }

  const reel = await ReelModel.create({
    creatorId: userId,
    universityId: creator.universityId,
    universityName: creator.universityName,
    location: latitude !== undefined && longitude !== undefined ? { type: 'Point', coordinates: [longitude, latitude] } : creator.campusLocation,
    locationName,
    caption,
    hashtags: (hashtags ?? []).map((item: string) => String(item).replace(/^#/, '').toLowerCase()),
    videoUrl,
    thumbnail: thumbnail ?? '',
    music: music ?? {},
    type,
    interests: interests ?? [],
    allowComments: allowComments ?? true,
    allowSharing: allowSharing ?? true,
    isPublic: isPublic ?? true,
    status: 'published',
    creatorRankSnapshot: `${creator.level} • ${creator.universityShortName ?? creator.universityName ?? ''}`.trim(),
  });

  await trackEngagementEvent({
    userId,
    universityId: String(creator.universityId),
    eventType: 'open_app',
    entityType: 'reel',
    entityId: String(reel._id),
    category: type,
  });

  res.status(201).json({ reel: serializeReel({ ...reel.toObject(), creatorId: creator }, userId) });
});

export const getReel = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const reel = await getReelById(String(req.params.id));
  if (!reel) throw new AppError('Reel not found', 404);

  const userId = req.user?.id;
  const liked = userId ? await ReelLikeModel.exists({ reelId: reel._id, userId }) : false;
  const saved = userId ? await ReelSaveModel.exists({ reelId: reel._id, userId }) : false;
  res.json({ reel: serializeReel({ ...reel, viewerHasLiked: liked, viewerHasSaved: saved }, userId) });
});

export const viewReel = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  if (!userId) throw new AppError('Unauthorized', 401);

  const reel = await ReelModel.findById(req.params.id);
  if (!reel) throw new AppError('Reel not found', 404);

  const watchedMs = Number(req.body.watchedMs ?? 0);
  const completed = Boolean(req.body.completed);
  await ReelViewModel.create({
    reelId: reel._id,
    viewerId: userId,
    universityId: reel.universityId,
    watchedMs,
    completed,
    deviceId: req.body.deviceId ?? '',
    source: req.body.source ?? 'feed',
  });

  await ReelModel.findByIdAndUpdate(reel._id, {
    $inc: { views: 1, watchTimeMs: watchedMs },
    $set: { completionRate: completed ? Math.min(100, (reel.completionRate ?? 0) + 2) : reel.completionRate },
  });
  await updateEngagementScore(reel._id);
  await trackEngagementEvent({
    userId,
    universityId: String(reel.universityId),
    eventType: 'view_reel',
    entityType: 'reel',
    entityId: String(reel._id),
    category: reel.type,
    watchTimeMs: watchedMs,
  });

  res.json({ success: true });
});

export const likeReel = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  if (!userId) throw new AppError('Unauthorized', 401);

  const reel = await ReelModel.findById(req.params.id);
  if (!reel) throw new AppError('Reel not found', 404);

  const existing = await ReelLikeModel.findOne({ reelId: reel._id, userId });
  if (existing) {
    await ReelLikeModel.deleteOne({ _id: existing._id });
    await ReelModel.findByIdAndUpdate(reel._id, { $inc: { likes: -1 } });
  } else {
    await ReelLikeModel.create({ reelId: reel._id, userId });
    await ReelModel.findByIdAndUpdate(reel._id, { $inc: { likes: 1 } });
  }

  await updateEngagementScore(reel._id);
  await trackEngagementEvent({ userId, universityId: String(reel.universityId), eventType: 'like', entityType: 'reel', entityId: String(reel._id), category: reel.type });
  res.json({ success: true });
});

export const saveReel = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  if (!userId) throw new AppError('Unauthorized', 401);

  const reel = await ReelModel.findById(req.params.id);
  if (!reel) throw new AppError('Reel not found', 404);

  const existing = await ReelSaveModel.findOne({ reelId: reel._id, userId });
  if (existing) {
    await ReelSaveModel.deleteOne({ _id: existing._id });
    await ReelModel.findByIdAndUpdate(reel._id, { $inc: { saves: -1 } });
  } else {
    await ReelSaveModel.create({ reelId: reel._id, userId });
    await ReelModel.findByIdAndUpdate(reel._id, { $inc: { saves: 1 } });
  }

  await updateEngagementScore(reel._id);
  await trackEngagementEvent({ userId, universityId: String(reel.universityId), eventType: 'save', entityType: 'reel', entityId: String(reel._id), category: reel.type });
  res.json({ success: true });
});

export const shareReel = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  if (!userId) throw new AppError('Unauthorized', 401);

  const reel = await ReelModel.findById(req.params.id);
  if (!reel) throw new AppError('Reel not found', 404);

  await ReelShareModel.create({ reelId: reel._id, userId, platform: req.body.platform ?? 'in-app', target: req.body.target ?? '' });
  await ReelModel.findByIdAndUpdate(reel._id, { $inc: { shares: 1 } });
  await updateEngagementScore(reel._id);
  await trackEngagementEvent({ userId, universityId: String(reel.universityId), eventType: 'share', entityType: 'reel', entityId: String(reel._id), category: reel.type });
  res.json({ success: true });
});

export const createReelComment = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  if (!userId) throw new AppError('Unauthorized', 401);

  const reel = await ReelModel.findById(req.params.id);
  if (!reel) throw new AppError('Reel not found', 404);
  if (!reel.allowComments) throw new AppError('Comments are disabled for this reel', 403);

  const comment = await ReelCommentModel.create({ reelId: reel._id, authorId: userId, body: req.body.body, parentId: req.body.parentId });
  await ReelModel.findByIdAndUpdate(reel._id, { $inc: { comments: 1 } });
  await updateEngagementScore(reel._id);
  await trackEngagementEvent({ userId, universityId: String(reel.universityId), eventType: 'comment', entityType: 'reel-comment', entityId: String(comment._id), category: reel.type });

  await NotificationModel.create({
    recipientId: reel.creatorId,
    senderId: userId,
    type: 'reply',
    title: 'New reel comment',
    body: req.body.body.slice(0, 160),
    data: { actionUrl: `/reels/${reel._id}` },
  });

  res.status(201).json({ comment: { id: String(comment._id), body: comment.body, createdAt: comment.createdAt } });
});

export const getReelComments = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const page = Number(req.query.page ?? 1);
  const limit = Math.min(Number(req.query.limit ?? 20), 50);
  const comments = await ReelCommentModel.find({ reelId: req.params.id, isHidden: { $ne: true } })
    .sort({ pinned: -1, createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .populate('authorId', 'username fullName avatarUrl level')
    .lean();

  const total = await ReelCommentModel.countDocuments({ reelId: req.params.id, isHidden: { $ne: true } });
  res.json({
    comments: comments.map((comment: any) => ({
      id: String(comment._id),
      body: comment.body,
      pinned: comment.pinned,
      likeCount: comment.likeCount ?? 0,
      createdAt: comment.createdAt,
      author: serializeCreator(comment.authorId),
    })),
    pagination: { page, limit, total, hasMore: page * limit < total },
  });
});

export const followCreator = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  if (!userId) throw new AppError('Unauthorized', 401);

  const creatorId = String(req.body.creatorId ?? req.params.creatorId);
  if (!mongoose.Types.ObjectId.isValid(creatorId)) throw new AppError('Invalid creator id', 400);

  if (String(userId) === creatorId) throw new AppError('You cannot follow yourself', 400);

  const existing = await CreatorFollowModel.findOne({ followerId: userId, creatorId });
  if (existing) {
    await CreatorFollowModel.deleteOne({ _id: existing._id });
  } else {
    await CreatorFollowModel.create({ followerId: userId, creatorId });
  }

  await trackEngagementEvent({ userId, eventType: 'follow_creator', entityType: 'user', entityId: creatorId, category: 'creator' });
  res.json({ success: true, following: !existing });
});

export const reportReel = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  if (!userId) throw new AppError('Unauthorized', 401);

  const reel = await ReelModel.findById(req.params.id);
  if (!reel) throw new AppError('Reel not found', 404);

  const report = await ReelReportModel.create({
    reelId: reel._id,
    reporterId: userId,
    category: req.body.category,
    reason: req.body.reason,
  });

  const reportCount = await ReelReportModel.countDocuments({ reelId: reel._id, status: 'open' });
  if (reportCount >= 3 || req.body.category === 'nsfw' || req.body.category === 'abuse') {
    reel.status = 'flagged';
    reel.moderationScore = Math.min(100, (reel.moderationScore ?? 0) + 25);
    await reel.save();
  }

  res.status(201).json({ success: true, id: String(report._id) });
});

export const getCreatorAnalytics = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  const creatorId = req.params.creatorId === 'me' ? userId : (req.params.creatorId ?? userId);
  if (!creatorId) throw new AppError('Unauthorized', 401);

  const [reels, likes, comments, saves, shares, views, followers] = await Promise.all([
    ReelModel.find({ creatorId }).lean(),
    ReelLikeModel.countDocuments({ reelId: { $in: await ReelModel.find({ creatorId }).distinct('_id') } }),
    ReelCommentModel.countDocuments({ authorId: creatorId }),
    ReelSaveModel.countDocuments({ reelId: { $in: await ReelModel.find({ creatorId }).distinct('_id') } }),
    ReelShareModel.countDocuments({ reelId: { $in: await ReelModel.find({ creatorId }).distinct('_id') } }),
    ReelViewModel.countDocuments({ reelId: { $in: await ReelModel.find({ creatorId }).distinct('_id') } }),
    CreatorFollowModel.countDocuments({ creatorId }),
  ]);

  const creator = await UserModel.findById(creatorId).select('username fullName avatarUrl level badges credibilityScore xp universityShortName universityName').lean();

  res.json({
    creator: serializeCreator(creator),
    reels: reels.length,
    metrics: { likes, comments, saves, shares, views, followers },
    socialInfluenceScore: Math.round((likes * 2 + comments * 2 + saves * 3 + shares * 4 + views * 0.2 + followers * 5) / 10),
    badges: creator?.badges ?? [],
  });
});

export const getTrendingCreators = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const universityId = req.user?.universityId;
  const limit = Math.min(Number(req.query.limit ?? 12), 30);
  const creators = await ReelModel.aggregate([
    { $match: { status: 'published', ...(universityId ? { universityId: new mongoose.Types.ObjectId(universityId) } : {}) } },
    {
      $group: {
        _id: '$creatorId',
        reels: { $sum: 1 },
        likes: { $sum: '$likes' },
        comments: { $sum: '$comments' },
        shares: { $sum: '$shares' },
        saves: { $sum: '$saves' },
        views: { $sum: '$views' },
        engagementScore: { $sum: '$engagementScore' },
      },
    },
    { $sort: { engagementScore: -1, views: -1 } },
    { $limit: limit },
  ]);

  const users = await UserModel.find({ _id: { $in: creators.map((item: any) => item._id) } }).select('username fullName avatarUrl level badges credibilityScore xp universityShortName universityName').lean();
  const userMap = new Map(users.map((user: any) => [String(user._id), user]));

  res.json({
    creators: creators.map((item: any, index: number) => {
      const user = userMap.get(String(item._id));
      return {
        rank: index + 1,
        id: String(item._id),
        creator: serializeCreator(user),
        reels: item.reels,
        likes: item.likes,
        comments: item.comments,
        shares: item.shares,
        saves: item.saves,
        views: item.views,
        engagementScore: item.engagementScore,
      };
    }),
  });
});

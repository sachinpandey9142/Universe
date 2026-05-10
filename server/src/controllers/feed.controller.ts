import type { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { getFeedPage, getTrendingFoodPlaces, getTrendingHostels, listUniversities } from '../services/feed.service';
import { PostModel } from '../models/Post';
import { CommentModel } from '../models/Comment';
import { XpTransactionModel } from '../models/XpTransaction';
import { UserModel } from '../models/User';
import type { AuthenticatedRequest } from '../middleware/auth.middleware';

export const feed = asyncHandler(async (req: Request, res: Response) => {
  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 10);
  const posts = await getFeedPage(undefined, page, limit);

  const total = await PostModel.countDocuments();

  res.json({
    posts: posts.map((post: any) => ({
      id: post._id.toString(),
      author: {
        id: post.authorId?._id?.toString() || post.authorId,
        username: post.authorId?.username,
        avatar: post.authorId?.avatarUrl,
      },
      type: post.type || 'general',
      caption: post.caption,
      mediaUrls: post.mediaUrls,
      hypeCount: post.hypeCount || 0,
      replies: post.commentCount || 0,
      credibility: post.authorId?.credibilityScore || 0,
      createdAt: post.createdAt,
      updatedAt: post.updatedAt,
    })),
    pagination: {
      page,
      limit,
      total,
      hasMore: page * limit < total,
    },
  });
});

export const trendingHostels = asyncHandler(async (req: Request, res: Response) => {
  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 10);
  const items = await getTrendingHostels();

  res.json({
    posts: items.slice((page - 1) * limit, page * limit).map((item: any) => ({
      id: item._id.toString(),
      title: item.name,
      type: 'hostel',
      price: item.rentPerMonth,
      distance: item.distanceKm,
      mediaUrls: item.imageUrls,
      hypeCount: item.rating || 0,
      credibility: item.verifiedStay ? 100 : 50,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    })),
    pagination: {
      page,
      limit,
      total: items.length,
      hasMore: page * limit < items.length,
    },
  });
});

export const trendingFoodPlaces = asyncHandler(async (req: Request, res: Response) => {
  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 10);
  const items = await getTrendingFoodPlaces();

  res.json({
    posts: items.slice((page - 1) * limit, page * limit).map((item: any) => ({
      id: item._id.toString(),
      title: item.name,
      type: 'foodplace',
      distance: item.distanceKm,
      mediaUrls: item.imageUrls,
      hypeCount: item.tasteRating || 0,
      credibility: item.verifiedReview ? 100 : 50,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    })),
    pagination: {
      page,
      limit,
      total: items.length,
      hasMore: page * limit < items.length,
    },
  });
});

export const universities = asyncHandler(async (_req: Request, res: Response) => {
  const items = await listUniversities();
  res.json({
    universities: items.map((u: any) => ({
      id: u._id.toString(),
      name: u.name,
      code: u.code,
      city: u.city,
      state: u.state,
    })),
  });
});

export const createPost = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const user = await UserModel.findById(userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const post = await PostModel.create({
    authorId: userId,
    universityId: user.universityId,
    ...req.body,
  });

  await XpTransactionModel.create({
    userId,
    reason: 'Created new post',
    amount: 50,
    sourceType: 'listing',
    relatedEntityId: String(post._id),
  });

  res.status(201).json({
    id: post._id.toString(),
    type: post.type,
    caption: post.caption,
    mediaUrls: post.mediaUrls,
    createdAt: post.createdAt,
  });
});

export const createComment = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const comment = await CommentModel.create({
    postId: req.body.postId,
    authorId: userId,
    body: req.body.body,
  });

  await PostModel.findByIdAndUpdate(req.body.postId, { $inc: { commentCount: 1 } });

  res.status(201).json({
    id: comment._id.toString(),
    postId: comment.postId.toString(),
    body: comment.body,
    createdAt: comment.createdAt,
  });
});

export const hypePost = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { postId } = req.params;

  await PostModel.findByIdAndUpdate(postId, { $inc: { hypeCount: 1 } });

  res.json({ success: true });
});

export const savePost = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { postId } = req.params;
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // TODO: Implement saved posts collection
  res.json({ success: true });
});

import { Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { StoryModel } from '../models/Story';
import mongoose from 'mongoose';

// Get grouped stories by user for the campus
export const getCampusStories = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const universityId = req.user?.universityId;

  if (!universityId || !mongoose.Types.ObjectId.isValid(universityId)) {
    return res.status(400).json({ success: false, message: 'University context required' });
  }

  // Aggregate stories grouped by author
  const stories = await StoryModel.aggregate([
    { $match: { universityId: new mongoose.Types.ObjectId(universityId), expiresAt: { $gt: new Date() } } },
    { $sort: { createdAt: 1 } },
    {
      $group: {
        _id: '$authorId',
        stories: { $push: '$$ROOT' },
        lastUpdated: { $last: '$createdAt' },
      },
    },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'author',
      },
    },
    { $unwind: '$author' },
    {
      $project: {
        'author.password': 0,
        'author.email': 0,
      },
    },
    { $sort: { lastUpdated: -1 } },
  ]);

  res.json({ success: true, data: stories });
});

export const createStory = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { mediaUrl, mediaType, caption, type } = req.body;
  const universityId = req.user?.universityId;

  if (!universityId || !mediaUrl) {
    return res.status(400).json({ success: false, message: 'Missing required fields' });
  }

  // Expires in 24 hours
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

  const story = await StoryModel.create({
    authorId: req.user?.id,
    universityId,
    mediaUrl,
    mediaType,
    caption,
    type,
    expiresAt,
  });

  res.status(201).json({ success: true, data: story });
});

export const viewStory = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { storyId } = req.params;

  await StoryModel.findByIdAndUpdate(storyId, {
    $addToSet: { views: req.user?.id },
  });

  res.json({ success: true });
});

export const reactToStory = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { storyId } = req.params;
  const { emoji } = req.body;

  await StoryModel.findByIdAndUpdate(storyId, {
    $push: { reactions: { userId: req.user?.id, emoji } },
  });

  res.json({ success: true });
});

import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { PostModel } from '../models/Post';
import { HostelModel } from '../models/Hostel';
import { FoodPlaceModel } from '../models/FoodPlace';
import { UserModel } from '../models/User';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import mongoose from 'mongoose';

export const universalSearch = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const query = String(req.query.q || '');
  const universityId = req.user?.universityId; // from auth token context
  const limit = 5;

  if (!query || query.length < 2) {
    return res.json({ posts: [], places: [], users: [] });
  }

  const regex = new RegExp(query, 'i');
  
  // Base query with optional university filtering to prioritize nearby
  const baseQuery =
    universityId && mongoose.Types.ObjectId.isValid(universityId)
      ? { universityId: new mongoose.Types.ObjectId(universityId) }
      : {};

  // Search Posts
  const posts = await PostModel.find({
    ...baseQuery,
    $or: [{ caption: regex }, { tags: regex }, { locationName: regex }]
  }).limit(limit).lean();

  // Search Places (Hostels + Food)
  const hostels = await HostelModel.find({
    ...baseQuery,
    $or: [{ title: regex }, { address: regex }, { tags: regex }]
  }).limit(limit).lean();

  const foodPlaces = await FoodPlaceModel.find({
    ...baseQuery,
    $or: [{ title: regex }, { address: regex }, { tags: regex }]
  }).limit(limit).lean();

  // Search Users
  const users = await UserModel.find({
    ...baseQuery,
    $or: [{ username: regex }, { fullName: regex }]
  }).select('username fullName avatarUrl level credibilityScore').limit(limit).lean();

  res.json({
    posts,
    places: [...hostels, ...foodPlaces].slice(0, limit * 2), // Merge places
    users
  });
});

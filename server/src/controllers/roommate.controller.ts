import { Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { RoommateProfileModel } from '../models/RoommateProfile';

export const getPotentialRoommates = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  const universityId = req.user?.universityId;

  if (!universityId) {
    return res.status(400).json({ success: false, message: 'University context required' });
  }

  // Get user's profile to exclude already swiped profiles
  const myProfile = await RoommateProfileModel.findOne({ userId });
  
  if (!myProfile) {
    return res.status(404).json({ success: false, message: 'Please create a roommate profile first' });
  }

  const excludedUsers = [...myProfile.swipesRight, ...myProfile.swipesLeft, userId];

  const potentialMatches = await RoommateProfileModel.find({
    universityId,
    userId: { $nin: excludedUsers },
    isActive: true,
  })
    .populate('userId', 'username avatarUrl level bio')
    .limit(20);

  // Here we could add a compatability score algorithm
  const scoredMatches = potentialMatches.map(profile => {
    let score = 50; // Base score
    if (profile.sleepSchedule === myProfile.sleepSchedule) score += 15;
    if (profile.cleanliness === myProfile.cleanliness) score += 15;
    if (profile.smoking === myProfile.smoking) score += 10;
    if (profile.drinking === myProfile.drinking) score += 10;
    
    return {
      ...profile.toObject(),
      compatibilityScore: Math.min(score, 100)
    };
  });

  res.json({ success: true, data: scoredMatches.sort((a, b) => b.compatibilityScore - a.compatibilityScore) });
});

export const swipeRoommate = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  const { targetUserId, action } = req.body; // action: 'right' | 'left'

  const myProfile = await RoommateProfileModel.findOne({ userId });
  if (!myProfile) return res.status(404).json({ success: false, message: 'Profile not found' });

  if (action === 'right') {
    myProfile.swipesRight.push(targetUserId);
    await myProfile.save();

    // Check for match
    const targetProfile = await RoommateProfileModel.findOne({ userId: targetUserId });
    if (targetProfile && targetProfile.swipesRight.includes(userId as any)) {
      // It's a match!
      myProfile.matches.push(targetUserId);
      targetProfile.matches.push(userId as any);
      await myProfile.save();
      await targetProfile.save();
      
      return res.json({ success: true, match: true });
    }
  } else {
    myProfile.swipesLeft.push(targetUserId);
    await myProfile.save();
  }

  res.json({ success: true, match: false });
});

export const createOrUpdateProfile = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  const universityId = req.user?.universityId;

  const profile = await RoommateProfileModel.findOneAndUpdate(
    { userId },
    { ...req.body, universityId },
    { new: true, upsert: true }
  );

  res.json({ success: true, data: profile });
});

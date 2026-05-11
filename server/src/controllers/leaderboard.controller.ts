import { Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { LeaderboardModel } from '../models/Leaderboard';

export const getCampusLeaderboard = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const universityId = req.user?.universityId;
  const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM

  if (!universityId) {
    return res.status(400).json({ success: false, message: 'University context required' });
  }

  const leaderboard = await LeaderboardModel.find({
    universityId,
    month: currentMonth
  })
    .sort({ xp: -1 })
    .limit(100)
    .populate('userId', 'username avatarUrl level badges credibilityScore');

  res.json({ success: true, data: leaderboard });
});

// A worker job would typically update this, but here's a helper for real-time updates
export const updateXP = async (userId: string, universityId: string, xpToAdd: number) => {
  const currentMonth = new Date().toISOString().slice(0, 7);
  
  await LeaderboardModel.findOneAndUpdate(
    { userId, universityId, month: currentMonth },
    { $inc: { xp: xpToAdd } },
    { upsert: true, new: true }
  );
};

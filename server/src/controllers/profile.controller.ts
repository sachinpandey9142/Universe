import type { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { UserModel } from '../models/User';
import { XpTransactionModel } from '../models/XpTransaction';
import { PostModel } from '../models/Post';
import { CommentModel } from '../models/Comment';
import { computeCredibilityScore, getXpLevel } from '../services/gamification.service';
import type { AuthenticatedRequest } from '../middleware/auth.middleware';

const getLevelIndex = (level: string) => {
  const levels = ['Freshman', 'Explorer', 'Insider', 'Campus Guide', 'City Master'];
  return levels.indexOf(level);
};

export const me = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const user = await UserModel.findById(userId).populate('universityId', 'name code');
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json({
    id: user._id.toString(),
    username: user.username,
    email: user.email,
    avatar: user.avatarUrl,
    university: user.universityId._id?.toString(),
    universityName: user.universityName,
    universityShortName: user.universityShortName,
    xp: user.xp,
    level: user.level,
    credibility: user.credibilityScore,
    bio: user.bio,
    badges: user.badges || [],
  });
});

export const profileStats = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const user = await UserModel.findById(userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const xpEntries = await XpTransactionModel.find({ userId }).lean();
  const totalXp = xpEntries.reduce((sum, entry) => sum + entry.amount, 0);
  const postsCount = await PostModel.countDocuments({ authorId: userId });
  const commentsCount = await CommentModel.countDocuments({ authorId: userId });

  const levelName = getXpLevel(totalXp);
  const levelIndex = getLevelIndex(levelName);

  res.json({
    xp: totalXp,
    level: levelIndex + 1, // 1-based level number
    levelName,
    credibility: user.credibilityScore,
    badges: user.badges || [],
    contributions: {
      posts: postsCount,
      reviews: 0, // TODO: Count reviews from the Review model
      comments: commentsCount,
      helpfulVotes: 0, // TODO: Track helpful votes
    },
    achievements: [
      // TODO: Generate achievements based on user stats
    ],
  });
});

export const getUserProfile = asyncHandler(async (req: Request, res: Response) => {
  const { userId } = req.params;

  const user = await UserModel.findById(userId).populate('universityId', 'name code');
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const postsCount = await PostModel.countDocuments({ authorId: userId });
  const commentsCount = await CommentModel.countDocuments({ authorId: userId });

  res.json({
    id: user._id.toString(),
    username: user.username,
    avatar: user.avatarUrl,
    university: (user.universityId as any)?.name,
    universityShortName: user.universityShortName,
    xp: user.xp,
    level: user.level,
    credibility: user.credibilityScore,
    bio: user.bio,
    badges: user.badges || [],
    postsCount,
    commentsCount,
  });
});

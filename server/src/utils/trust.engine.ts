import { UserModel } from '../models/User';
import { PostModel } from '../models/Post';

export const VERIFICATION_LEVELS = [
  'Freshman',           // 0 - 100 XP
  'Verified Student',   // 100 - 500 XP + Verified Email
  'Campus Guide',       // 500 - 2000 XP + High Credibility
  'City Expert'         // 2000+ XP + Local Posts
];

export async function evaluateUserTrustScore(userId: string) {
  const user = await UserModel.findById(userId);
  if (!user) return;

  // 1. Calculate XP based level
  let newLevel = 'Freshman';
  if (user.xp > 2000 && user.credibilityScore > 80) newLevel = 'City Expert';
  else if (user.xp > 500 && user.credibilityScore > 50) newLevel = 'Campus Guide';
  else if (user.xp > 100 && user.verifiedEmail) newLevel = 'Verified Student';

  // 2. Anti-spam / Fake review check (Basic implementation)
  const recentPosts = await PostModel.find({ authorId: userId })
    .sort({ createdAt: -1 })
    .limit(10)
    .lean();
  
  let spamPenalty = 0;
  if (recentPosts.length > 5) {
    const timeDiffs = [];
    for (let i = 1; i < recentPosts.length; i++) {
      const diff = (recentPosts[i-1].createdAt as any).getTime() - (recentPosts[i].createdAt as any).getTime();
      timeDiffs.push(diff);
    }
    const avgTime = timeDiffs.reduce((a, b) => a + b, 0) / timeDiffs.length;
    // If average time between posts is less than 5 minutes, penalize
    if (avgTime < 5 * 60 * 1000) {
      spamPenalty = 10;
    }
  }

  // Update credibility
  const newCredibility = Math.max(0, Math.min(100, user.credibilityScore - spamPenalty));

  await UserModel.findByIdAndUpdate(userId, {
    level: newLevel,
    credibilityScore: newCredibility
  });

  return { level: newLevel, credibilityScore: newCredibility };
}

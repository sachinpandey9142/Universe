import { ReelModel } from '../models/Reel';
import { UserActivityModel } from '../models/UserActivity';

export interface ReelRankingContext {
  universityId?: string;
  userId?: string;
  latitude?: number;
  longitude?: number;
  interests?: string[];
  limit?: number;
}

function timeOfDayBias(): Record<'morning' | 'afternoon' | 'evening' | 'night', number> {
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 12) return { morning: 1.1, afternoon: 0.95, evening: 0.9, night: 0.8 };
  if (hour >= 12 && hour < 17) return { morning: 0.95, afternoon: 1.1, evening: 0.95, night: 0.85 };
  if (hour >= 17 && hour < 22) return { morning: 0.9, afternoon: 0.95, evening: 1.15, night: 1.05 };
  return { morning: 0.8, afternoon: 0.85, evening: 1, night: 1.15 };
}

function computeScore(reel: any, context: ReelRankingContext, interests: string[]) {
  const recencyHours = Math.max(1, (Date.now() - new Date(reel.createdAt).getTime()) / (1000 * 60 * 60));
  const recencyScore = Math.max(0, 1 - recencyHours / 72);
  const completionScore = Math.min((reel.completionRate ?? 0) / 100, 1);
  const watchScore = Math.min((reel.watchTimeMs ?? 0) / 90000, 1);
  const engagementScore = Math.min(((reel.likes ?? 0) * 1.2 + (reel.comments ?? 0) * 1.8 + (reel.shares ?? 0) * 2.2 + (reel.saves ?? 0) * 2.4) / 200, 1);
  const universityBoost = context.universityId && String(reel.universityId) === String(context.universityId) ? 1 : 0.7;
  const interestBoost = interests.length === 0
    ? 0.6
    : Math.min(
        reel.hashtags?.some((tag: string) => interests.includes(String(tag).toLowerCase())) || reel.tags?.some((tag: string) => interests.includes(String(tag).toLowerCase())) ? 1 : 0.6,
        1
      );

  const nearBoost = context.latitude !== undefined && context.longitude !== undefined && reel.location?.coordinates
    ? (() => {
        const dx = Number(reel.location.coordinates[0]) - Number(context.longitude);
        const dy = Number(reel.location.coordinates[1]) - Number(context.latitude);
        const km = Math.sqrt(dx * dx + dy * dy);
        return Math.max(0.55, 1 - Math.min(km, 0.12) / 0.12);
      })()
    : 0.75;

  const bias = timeOfDayBias();
  const reelType = String(reel.type ?? 'daily-life');
  const timeWeight = reelType === 'food-review' ? bias.morning : reelType === 'event-clip' ? bias.evening : reelType === 'nightlife' ? bias.night : bias.afternoon;

  return (
    recencyScore * 0.18 +
    completionScore * 0.26 +
    watchScore * 0.18 +
    engagementScore * 0.22 +
    universityBoost * 0.08 +
    interestBoost * 0.05 +
    nearBoost * 0.03
  ) * timeWeight;
}

export async function getInterestSignals(userId?: string): Promise<string[]> {
  if (!userId) return [];

  const recentEvents = await UserActivityModel.find({ userId })
    .sort({ createdAt: -1 })
    .limit(200)
    .lean();

  const signals = new Set<string>();
  for (const event of recentEvents) {
    if (event.category) signals.add(String(event.category).toLowerCase());
    if (event.entityType) signals.add(String(event.entityType).toLowerCase());
  }

  return Array.from(signals).slice(0, 20);
}

export async function getRecommendedReels(context: ReelRankingContext = {}) {
  const limit = context.limit ?? 12;
  const interests = context.interests ?? (await getInterestSignals(context.userId));

  const query: Record<string, any> = { status: 'published', isPublic: true };
  if (context.universityId) query.universityId = context.universityId;

  const reels = await ReelModel.find(query)
    .sort({ engagementScore: -1, createdAt: -1 })
    .limit(120)
    .populate('creatorId', 'username fullName avatarUrl level credibilityScore badges universityShortName universityName')
    .lean();

  const ranked = reels
    .map((reel: any) => ({
      ...reel,
      recommendationScore: computeScore(reel, context, interests),
    }))
    .sort((a, b) => b.recommendationScore - a.recommendationScore)
    .slice(0, limit);

  return ranked;
}

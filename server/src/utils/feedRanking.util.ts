/**
 * Feed Ranking Engine
 *
 * Computes a composite score for each post based on:
 *   - Distance from campus (closer = higher score)
 *   - Engagement (hype, comments, saves)
 *   - Trust signals (verified visit, credibility)
 *   - Freshness (recency decay)
 *
 * A nearby verified post will always rank higher than an old viral one.
 */

const WEIGHTS = {
  distance: 0.35,   // 35% — proximity is the most important factor
  engagement: 0.25, // 25% — hype + comments + saves
  trust: 0.25,      // 25% — verified visit + credibility score
  freshness: 0.15,  // 15% — time decay
};

const MAX_ENGAGEMENT = 1000; // Normalisation cap
const MAX_DISTANCE_KM = 20;  // Posts beyond this get 0 distance score
const HALF_LIFE_HOURS = 24;  // Score halves every 24 hours

interface PostScoreInput {
  distanceKm: number;
  hypeCount: number;
  commentCount: number;
  saveCount: number;
  verifiedVisit: boolean;
  credibilityScore: number;
  createdAt: Date | string;
}

/**
 * Returns a 0-1 score — higher is better.
 */
export function computePostScore(post: PostScoreInput): number {
  // 1. Distance score (inverse — closer is better)
  const distanceCapped = Math.min(post.distanceKm, MAX_DISTANCE_KM);
  const distanceScore = 1 - distanceCapped / MAX_DISTANCE_KM;

  // 2. Engagement score
  const totalEngagement = post.hypeCount + post.commentCount * 1.5 + post.saveCount * 2;
  const engagementScore = Math.min(totalEngagement / MAX_ENGAGEMENT, 1);

  // 3. Trust score
  const verifiedBonus = post.verifiedVisit ? 0.4 : 0;
  const credibilityNorm = Math.min(post.credibilityScore / 100, 0.6);
  const trustScore = verifiedBonus + credibilityNorm;

  // 4. Freshness score (exponential decay)
  const ageHours = (Date.now() - new Date(post.createdAt).getTime()) / (1000 * 60 * 60);
  const freshnessScore = Math.pow(0.5, ageHours / HALF_LIFE_HOURS);

  return (
    WEIGHTS.distance * distanceScore +
    WEIGHTS.engagement * engagementScore +
    WEIGHTS.trust * trustScore +
    WEIGHTS.freshness * freshnessScore
  );
}

/**
 * Applies ranking to a list of posts and returns them sorted best-first.
 * Can be applied on top of MongoDB aggregation results.
 */
export function rankPosts<T extends PostScoreInput>(posts: T[]): T[] {
  return [...posts].sort((a, b) => computePostScore(b) - computePostScore(a));
}

/**
 * Formats distance into a human-readable string.
 * "0.3 km away", "1.4 km away", "Near LPU"
 */
export function formatDistance(distanceKm: number, universityName?: string): string {
  if (distanceKm < 0.1) return universityName ? `On ${universityName} campus` : 'On campus';
  if (distanceKm < 1) return `${Math.round(distanceKm * 1000)} m away`;
  return `${distanceKm.toFixed(1)} km away`;
}

/**
 * Returns a label like "Near LPU" or "Near campus"
 */
export function getNearbyLabel(universityShortName?: string): string {
  return universityShortName ? `Near ${universityShortName}` : 'Near campus';
}

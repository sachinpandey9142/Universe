export function getXpLevel(xp: number) {
  if (xp >= 1500) return 'City Master';
  if (xp >= 850) return 'Campus Guide';
  if (xp >= 400) return 'Insider';
  if (xp >= 150) return 'Explorer';
  return 'Freshman';
}

export function computeCredibilityScore(values: { verifiedVisits: number; peerValidations: number; reports: number; } ) {
  const base = 60 + values.verifiedVisits * 4 + values.peerValidations * 3 - values.reports * 8;
  return Math.max(0, Math.min(100, base));
}

export const xpRewards = {
  newListing: 50,
  qualityReview: 30,
  verification: 20,
  helpfulComment: 10,
} as const;

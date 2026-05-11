import { PostModel } from '../models/Post';
import { HostelModel } from '../models/Hostel';
import { FoodPlaceModel } from '../models/FoodPlace';
import { UniversityModel } from '../models/University';
import { rankPosts, formatDistance, getNearbyLabel } from '../utils/feedRanking.util';

export interface FeedQueryParams {
  universityId?: string;
  latitude?: number;
  longitude?: number;
  radiusKm?: number;
  category?: string;
  page?: number;
  limit?: number;
}

/**
 * Geospatial feed using $geoNear aggregation.
 * If coordinates are provided, posts are sorted by proximity + ranking score.
 * Falls back to chronological if no location is given.
 */
export async function getFeedPage(params: FeedQueryParams = {}) {
  const { universityId, latitude, longitude, radiusKm = 15, category, page = 1, limit = 10 } = params;
  const skip = (page - 1) * limit;

  const hasLocation = latitude !== undefined && longitude !== undefined;

  let posts: any[];
  let total: number;

  if (hasLocation) {
    // --- GEOSPATIAL PATH ---
    // $geoNear must be the first stage in the aggregation pipeline
    const matchStage: Record<string, any> = {};
    if (universityId) matchStage.universityId = { $toObjectId: universityId };
    if (category) matchStage.type = category;

    const pipeline: any[] = [
      {
        $geoNear: {
          near: { type: 'Point', coordinates: [longitude, latitude] },
          distanceField: 'distanceMeters', // added field with distance from query point
          maxDistance: radiusKm * 1000,    // metres
          spherical: true,
          query: matchStage,
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: 'authorId',
          foreignField: '_id',
          as: 'author',
          pipeline: [{ $project: { username: 1, fullName: 1, avatarUrl: 1, level: 1, credibilityScore: 1 } }],
        },
      },
      { $unwind: { path: '$author', preserveNullAndEmptyArrays: true } },
      { $skip: skip },
      { $limit: limit },
    ];

    const countPipeline: any[] = [
      {
        $geoNear: {
          near: { type: 'Point', coordinates: [longitude, latitude] },
          distanceField: 'distanceMeters',
          maxDistance: radiusKm * 1000,
          spherical: true,
          query: matchStage,
        },
      },
      { $count: 'total' },
    ];

    const [results, countResult] = await Promise.all([
      PostModel.aggregate(pipeline),
      PostModel.aggregate(countPipeline),
    ]);

    posts = results;
    total = countResult[0]?.total ?? 0;
  } else {
    // --- FALLBACK: chronological by university ---
    const filter: Record<string, any> = {};
    if (universityId) filter.universityId = universityId;
    if (category) filter.type = category;

    [posts, total] = await Promise.all([
      PostModel.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('authorId', 'username fullName avatarUrl level credibilityScore')
        .lean(),
      PostModel.countDocuments(filter),
    ]);

    // Normalize shape
    posts = posts.map((p: any) => ({ ...p, author: p.authorId, distanceMeters: 0 }));
  }

  // Apply client-side ranking on the page window
  const postsWithMeta = posts.map((p: any) => {
    const distanceKm = (p.distanceMeters ?? 0) / 1000;
    const author = p.author ?? {};
    return {
      id: String(p._id),
      author: {
        id: String(author._id ?? ''),
        username: author.username ?? '',
        avatar: author.avatarUrl ?? null,
        level: author.level ?? 'Freshman',
        credibilityScore: author.credibilityScore ?? 0,
      },
      type: p.type,
      caption: p.caption,
      media: p.media ?? [],
      tags: p.tags ?? [],
      ratings: p.ratings ?? {},
      priceLabel: p.priceLabel ?? '',
      hypeCount: p.hypeCount ?? 0,
      commentCount: p.commentCount ?? 0,
      saveCount: p.saveCount ?? 0,
      verifiedVisit: p.verifiedVisit ?? false,
      trustScore: p.trustScore ?? 0,
      // Location metadata
      locationName: p.locationName ?? '',
      city: p.city ?? '',
      state: p.state ?? '',
      nearbyUniversity: p.nearbyUniversity ?? p.universityName ?? '',
      // Distance fields
      distanceKm: parseFloat(distanceKm.toFixed(2)),
      distanceLabel: formatDistance(distanceKm, p.universityShortName ?? p.nearbyUniversity),
      nearbyLabel: getNearbyLabel(p.universityShortName ?? p.nearbyUniversity),
      // Timestamps
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
    };
  });

  // Apply ranking engine (sorts the current page)
  const ranked = rankPosts(
    postsWithMeta.map((p) => ({
      ...p,
      credibilityScore: p.author.credibilityScore,
    }))
  );

  return { posts: ranked, total };
}

export async function getTrendingHostels(universityId?: string, longitude?: number, latitude?: number) {
  if (longitude !== undefined && latitude !== undefined) {
    return HostelModel.aggregate([
      {
        $geoNear: {
          near: { type: 'Point', coordinates: [longitude, latitude] },
          distanceField: 'distanceMeters',
          maxDistance: 10000,
          spherical: true,
          ...(universityId ? { query: { universityId } } : {}),
        },
      },
      { $sort: { verifiedStay: -1, safetyScore: -1, distanceMeters: 1 } },
      { $limit: 8 },
    ]);
  }

  const filter = universityId ? { universityId } : {};
  return HostelModel.find(filter).sort({ verifiedStay: -1, safetyScore: -1, distanceFromCampusKm: 1 }).limit(8).lean();
}

export async function getTrendingFoodPlaces(universityId?: string, longitude?: number, latitude?: number) {
  if (longitude !== undefined && latitude !== undefined) {
    return FoodPlaceModel.aggregate([
      {
        $geoNear: {
          near: { type: 'Point', coordinates: [longitude, latitude] },
          distanceField: 'distanceMeters',
          maxDistance: 5000,
          spherical: true,
          ...(universityId ? { query: { universityId } } : {}),
        },
      },
      { $sort: { tasteRating: -1, hygieneScore: -1, distanceMeters: 1 } },
      { $limit: 8 },
    ]);
  }

  const filter = universityId ? { universityId } : {};
  return FoodPlaceModel.find(filter).sort({ tasteRating: -1, hygieneScore: -1, distanceFromCampusKm: 1 }).limit(8).lean();
}

export async function listUniversities() {
  return UniversityModel.find().sort({ name: 1 }).lean();
}

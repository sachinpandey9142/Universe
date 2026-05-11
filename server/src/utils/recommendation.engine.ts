import { PostModel } from '../models/Post';
import { HostelModel } from '../models/Hostel';
import { FoodPlaceModel } from '../models/FoodPlace';
import { UniversityModel } from '../models/University';

const TIME_WEIGHTS = {
  MORNING: { food: 0.6, study: 0.3, general: 0.1 },
  AFTERNOON: { food: 0.3, study: 0.5, general: 0.2 },
  EVENING: { food: 0.4, event: 0.4, general: 0.2 },
  NIGHT: { lateNightFood: 0.8, general: 0.2 },
};

function getTimeOfDay(): keyof typeof TIME_WEIGHTS {
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 12) return 'MORNING';
  if (hour >= 12 && hour < 17) return 'AFTERNOON';
  if (hour >= 17 && hour < 22) return 'EVENING';
  return 'NIGHT';
}

export interface RecommendationParams {
  universityId: string;
  latitude: number;
  longitude: number;
  userId: string;
  radiusKm?: number;
}

export async function getRecommendations(params: RecommendationParams) {
  const { universityId, latitude, longitude, radiusKm = 10 } = params;
  const timeOfDay = getTimeOfDay();
  const weights = TIME_WEIGHTS[timeOfDay];

  const baseGeoQuery = {
    $geoNear: {
      near: { type: 'Point' as const, coordinates: [longitude, latitude] as [number, number] },
      distanceField: 'distanceMeters',
      maxDistance: radiusKm * 1000,
      spherical: true,
      query: { universityId: { $toObjectId: universityId } },
    },
  };

  // 1. Fetch nearest essentials (Hostels, Cafes)
  const [nearestHostels, nearestFoodPlaces] = await Promise.all([
    HostelModel.aggregate([
      baseGeoQuery,
      { $sort: { safetyScore: -1, distanceMeters: 1 } },
      { $limit: 3 }
    ]),
    FoodPlaceModel.aggregate([
      baseGeoQuery,
      { $sort: { tasteRating: -1, distanceMeters: 1 } },
      { $limit: 5 }
    ])
  ]);

  // 2. Fetch trending posts (High engagement)
  const trendingPosts = await PostModel.aggregate([
    baseGeoQuery,
    { $match: { hypeCount: { $gt: 5 } } },
    { $sort: { hypeCount: -1, createdAt: -1 } },
    { $limit: 5 },
    {
      $lookup: {
        from: 'users',
        localField: 'authorId',
        foreignField: '_id',
        as: 'author',
      }
    },
    { $unwind: '$author' },
    {
      $project: {
        _id: 1, type: 1, caption: 1, media: 1, distanceMeters: 1, hypeCount: 1,
        author: { _id: 1, username: 1, avatarUrl: 1, level: 1, credibilityScore: 1 }
      }
    }
  ]);

  // 3. Hidden Gems (High trust, low comment count)
  const hiddenGems = await FoodPlaceModel.aggregate([
    baseGeoQuery,
    { $match: { tasteRating: { $gte: 4 }, crowdedness: { $lt: 3 } } },
    { $limit: 3 }
  ]);

  return {
    timeOfDay,
    nearbyEssentials: {
      hostels: nearestHostels,
      food: nearestFoodPlaces
    },
    trending: trendingPosts,
    hiddenGems
  };
}

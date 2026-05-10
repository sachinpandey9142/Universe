import { PostModel } from '../models/Post';
import { HostelModel } from '../models/Hostel';
import { FoodPlaceModel } from '../models/FoodPlace';
import { UniversityModel } from '../models/University';

export async function getFeedPage(universityId?: string, page = 1, limit = 10) {
  const filter = universityId ? { universityId } : {};
  const posts = await PostModel.find(filter)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .populate('authorId', 'username fullName avatarUrl level credibilityScore')
    .lean();

  return posts;
}

export async function getTrendingHostels(universityId?: string) {
  const filter = universityId ? { universityId } : {};
  return HostelModel.find(filter).sort({ verifiedStay: -1, safetyScore: -1, distanceKm: 1 }).limit(8).lean();
}

export async function getTrendingFoodPlaces(universityId?: string) {
  const filter = universityId ? { universityId } : {};
  return FoodPlaceModel.find(filter).sort({ tasteRating: -1, hygieneScore: -1, distanceKm: 1 }).limit(8).lean();
}

export async function listUniversities() {
  return UniversityModel.find().sort({ name: 1 }).lean();
}

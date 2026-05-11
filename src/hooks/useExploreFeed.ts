import { useInfiniteQuery } from '@tanstack/react-query';
import { httpClient } from '@/lib/api/http';

export interface Post {
  id: string;
  author: {
    id: string;
    username: string;
    avatar?: string;
    level: string;
    credibilityScore: number;
  };
  type: string;
  caption: string;
  media: string[];
  tags: string[];
  ratings: {
    overall?: number;
    food?: number;
    safety?: number;
    hygiene?: number;
  };
  priceLabel?: string;
  hypeCount: number;
  commentCount: number;
  saveCount: number;
  verifiedVisit: boolean;
  trustScore: number;
  // Location metadata returned by the geospatial feed
  locationName?: string;
  city?: string;
  state?: string;
  nearbyUniversity?: string;
  distanceKm: number;
  distanceLabel: string;   // "0.8 km away"
  nearbyLabel: string;     // "Near LPU"
  createdAt: string;
  updatedAt: string;
}

interface FeedResponse {
  posts: Post[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
  meta?: {
    locationEnabled: boolean;
    radiusKm: number;
  };
}

interface FeedParams {
  latitude?: number;
  longitude?: number;
  radiusKm?: number;
  category?: string;
  universityId?: string;
  limit?: number;
}

export const useExploreFeed = (params?: FeedParams) => {
  return useInfiniteQuery({
    queryKey: ['exploreFeed', params],
    queryFn: async ({ pageParam = 1 }) => {
      const response = await httpClient.get<FeedResponse>('/feed', {
        params: {
          page: pageParam,
          limit: params?.limit ?? 10,
          lat: params?.latitude,
          lng: params?.longitude,
          radius: params?.radiusKm ?? 15,
          category: params?.category,
          universityId: params?.universityId,
        },
      });
      return response.data;
    },
    getNextPageParam: (lastPage) => {
      return lastPage.pagination.hasMore ? (lastPage.pagination.page + 1) : undefined;
    },
    initialPageParam: 1,
    staleTime: 1000 * 60 * 2, // 2 min — feed should feel live
  });
};

export const useTrendingHostels = (latitude?: number, longitude?: number) => {
  return useInfiniteQuery({
    queryKey: ['trendingHostels', latitude, longitude],
    queryFn: async ({ pageParam = 1 }) => {
      const response = await httpClient.get<FeedResponse>('/feed/trending-hostels', {
        params: { page: pageParam, limit: 10, lat: latitude, lng: longitude },
      });
      return response.data;
    },
    getNextPageParam: (lastPage) => {
      return lastPage.pagination.hasMore ? (lastPage.pagination.page + 1) : undefined;
    },
    initialPageParam: 1,
    staleTime: 1000 * 60 * 5,
  });
};

export const useTrendingFoodPlaces = (latitude?: number, longitude?: number) => {
  return useInfiniteQuery({
    queryKey: ['trendingFoodPlaces', latitude, longitude],
    queryFn: async ({ pageParam = 1 }) => {
      const response = await httpClient.get<FeedResponse>('/feed/trending-food-places', {
        params: { page: pageParam, limit: 10, lat: latitude, lng: longitude },
      });
      return response.data;
    },
    getNextPageParam: (lastPage) => {
      return lastPage.pagination.hasMore ? (lastPage.pagination.page + 1) : undefined;
    },
    initialPageParam: 1,
    staleTime: 1000 * 60 * 5,
  });
};

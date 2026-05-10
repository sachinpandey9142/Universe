import { useInfiniteQuery } from '@tanstack/react-query';
import { httpClient } from '~/lib/api/http';

export interface Post {
  id: string;
  author: {
    id: string;
    username: string;
    avatar?: string;
  };
  type: 'hostel' | 'foodplace' | 'event' | 'general';
  caption: string;
  mediaUrls?: string[];
  hypeCount: number;
  replies: number;
  distance?: number;
  price?: number;
  location?: {
    name: string;
    latitude: number;
    longitude: number;
  };
  credibility: number;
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
}

interface FeedParams {
  category?: string;
  latitude?: number;
  longitude?: number;
  limit?: number;
}

/**
 * Hook for infinite scroll feed with pagination
 */
export const useExploreFeed = (params?: FeedParams) => {
  return useInfiniteQuery({
    queryKey: ['exploreFeed', params],
    queryFn: async ({ pageParam = 1 }) => {
      const response = await httpClient.get<FeedResponse>('/feed', {
        params: {
          page: pageParam,
          limit: params?.limit ?? 10,
          category: params?.category,
          latitude: params?.latitude,
          longitude: params?.longitude,
        },
      });
      return response.data;
    },
    getNextPageParam: (lastPage) => {
      return lastPage.pagination.hasMore ? (lastPage.pagination.page + 1) : undefined;
    },
    initialPageParam: 1,
  });
};

/**
 * Hook for trending hostels
 */
export const useTrendingHostels = () => {
  return useInfiniteQuery({
    queryKey: ['trendingHostels'],
    queryFn: async ({ pageParam = 1 }) => {
      const response = await httpClient.get<FeedResponse>('/feed/trending-hostels', {
        params: { page: pageParam, limit: 10 },
      });
      return response.data;
    },
    getNextPageParam: (lastPage) => {
      return lastPage.pagination.hasMore ? (lastPage.pagination.page + 1) : undefined;
    },
    initialPageParam: 1,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

/**
 * Hook for trending food places
 */
export const useTrendingFoodPlaces = () => {
  return useInfiniteQuery({
    queryKey: ['trendingFoodPlaces'],
    queryFn: async ({ pageParam = 1 }) => {
      const response = await httpClient.get<FeedResponse>('/feed/trending-food-places', {
        params: { page: pageParam, limit: 10 },
      });
      return response.data;
    },
    getNextPageParam: (lastPage) => {
      return lastPage.pagination.hasMore ? (lastPage.pagination.page + 1) : undefined;
    },
    initialPageParam: 1,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

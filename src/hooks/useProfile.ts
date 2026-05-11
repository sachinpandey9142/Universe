import { useQuery } from '@tanstack/react-query';
import { httpClient } from '@/lib/api/http';

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  avatar?: string;
  university: string;
  xp: number;
  level: number;
  credibility: number;
  bio?: string;
  postsCount: number;
  reviewsCount: number;
  followers: number;
  following: number;
}

export interface ProfileStats {
  xp: number;
  level: number;
  levelName: string; // e.g., "Freshman", "Explorer", etc.
  credibility: number;
  badges: Array<{
    id: string;
    name: string;
    icon: string;
    unlockedAt: string;
  }>;
  contributions: {
    posts: number;
    reviews: number;
    comments: number;
    helpfulVotes: number;
  };
  achievements: Array<{
    id: string;
    title: string;
    description: string;
    unlockedAt: string;
  }>;
}

/**
 * Hook to get current user's profile
 */
export const useProfile = () => {
  return useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const response = await httpClient.get<UserProfile>('/profile/me');
      return response.data;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

/**
 * Hook to get profile stats (XP, badges, achievements)
 */
export const useProfileStats = () => {
  return useQuery({
    queryKey: ['profileStats'],
    queryFn: async () => {
      const response = await httpClient.get<ProfileStats>('/profile/stats');
      return response.data;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

/**
 * Hook to get user profile by ID
 */
export const useUserProfile = (userId: string) => {
  return useQuery({
    queryKey: ['userProfile', userId],
    queryFn: async () => {
      const response = await httpClient.get<UserProfile>(`/profile/${userId}`);
      return response.data;
    },
    enabled: !!userId,
  });
};

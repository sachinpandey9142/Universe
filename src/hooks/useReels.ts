import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { httpClient } from '@/lib/api/http';
import { useAppStore } from '@/store/useAppStore';

export interface ReelCreator {
  id: string;
  username: string;
  fullName?: string;
  avatarUrl?: string;
  level?: string;
  credibilityScore?: number;
  badges?: string[];
  universityShortName?: string;
  universityName?: string;
}

export interface ReelItem {
  id: string;
  creator: ReelCreator | null;
  caption: string;
  hashtags: string[];
  videoUrl: string;
  thumbnail?: string;
  music?: { title?: string; artist?: string; url?: string } | null;
  type: string;
  locationName?: string;
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  views: number;
  watchTimeMs: number;
  completionRate: number;
  engagementScore: number;
  recommendationScore?: number;
  createdAt: string;
  updatedAt: string;
  isLiked?: boolean;
  isSaved?: boolean;
}

interface ReelsResponse {
  reels: ReelItem[];
  pagination: { page: number; limit: number; total: number; hasMore: boolean };
}

export const useReelsFeed = () => {
  const { campusLatitude, campusLongitude } = useAppStore();
  const queryClient = useQueryClient();

  return useInfiniteQuery({
    queryKey: ['reelsFeed', campusLatitude, campusLongitude],
    queryFn: async ({ pageParam = 1 }) => {
      const response = await httpClient.get<ReelsResponse>('/reels', {
        params: { page: pageParam, limit: 8, lat: campusLatitude, lng: campusLongitude },
      });
      return response.data;
    },
    getNextPageParam: (lastPage) => (lastPage.pagination.hasMore ? lastPage.pagination.page + 1 : undefined),
    initialPageParam: 1,
    staleTime: 1000 * 20,
  });
};

export const useCreateReel = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: any) => {
      const response = await httpClient.post('/reels', payload);
      return response.data as { reel: ReelItem };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reelsFeed'] });
      queryClient.invalidateQueries({ queryKey: ['pulseDashboard'] });
    },
  });
};

export const useViewReel = () => {
  return useMutation({
    mutationFn: async ({ reelId, watchedMs, completed = false, source = 'feed', deviceId }: { reelId: string; watchedMs: number; completed?: boolean; source?: string; deviceId?: string }) => {
      const response = await httpClient.post(`/reels/${reelId}/view`, { watchedMs, completed, source, deviceId });
      return response.data;
    },
  });
};

export const useLikeReel = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (reelId: string) => {
      const response = await httpClient.post(`/reels/${reelId}/like`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reelsFeed'] });
      queryClient.invalidateQueries({ queryKey: ['pulseDashboard'] });
    },
  });
};

export const useSaveReel = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (reelId: string) => {
      const response = await httpClient.post(`/reels/${reelId}/save`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reelsFeed'] });
    },
  });
};

export const useShareReel = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ reelId, platform, target }: { reelId: string; platform?: string; target?: string }) => {
      const response = await httpClient.post(`/reels/${reelId}/share`, { platform, target });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reelsFeed'] });
    },
  });
};

export const useCommentReel = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ reelId, body, parentId }: { reelId: string; body: string; parentId?: string }) => {
      const response = await httpClient.post(`/reels/${reelId}/comments`, { body, parentId });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reelsFeed'] });
    },
  });
};

export const useFollowCreator = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (creatorId: string) => {
      const response = await httpClient.post(`/reels/${creatorId}/follow`, { creatorId });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trendingCreators'] });
      queryClient.invalidateQueries({ queryKey: ['pulseDashboard'] });
    },
  });
};

export const useReportReel = () => {
  return useMutation({
    mutationFn: async ({ reelId, category, reason }: { reelId: string; category: string; reason: string }) => {
      const response = await httpClient.post(`/reels/${reelId}/report`, { category, reason });
      return response.data;
    },
  });
};

export const useTrendingCreators = () => {
  return useQuery({
    queryKey: ['trendingCreators'],
    queryFn: async () => {
      const response = await httpClient.get('/reels/trending-creators');
      return response.data as { creators: Array<{ id: string; creator: ReelCreator; reels: number; likes: number; comments: number; shares: number; saves: number; views: number; engagementScore: number }> };
    },
    staleTime: 1000 * 60,
  });
};

export const useReelComments = (reelId?: string) => {
  return useInfiniteQuery({
    queryKey: ['reelComments', reelId],
    queryFn: async ({ pageParam = 1 }) => {
      const response = await httpClient.get(`/reels/${reelId}/comments`, {
        params: { page: pageParam, limit: 20 },
      });
      return response.data as { comments: Array<any>; pagination: { page: number; limit: number; total: number; hasMore: boolean } };
    },
    getNextPageParam: (lastPage) => (lastPage.pagination.hasMore ? lastPage.pagination.page + 1 : undefined),
    initialPageParam: 1,
    enabled: !!reelId,
    staleTime: 1000 * 15,
  });
};

export const useCreatorAnalytics = (creatorId?: string) => {
  return useQuery({
    queryKey: ['creatorAnalytics', creatorId],
    queryFn: async () => {
      const response = await httpClient.get(`/reels/creator/${creatorId ?? 'me'}/analytics`);
      return response.data as { creator: ReelCreator; reels: number; metrics: any; socialInfluenceScore: number; badges: string[] };
    },
    enabled: !!creatorId,
    staleTime: 1000 * 60,
  });
};

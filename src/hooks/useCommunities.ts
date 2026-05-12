import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { httpClient } from '@/lib/api/http';

export interface Community {
  id: string;
  name: string;
  university: string;
  memberCount: number;
  messageCount?: number;
  description?: string;
  avatar?: string;
  latestMessage?: {
    sender: string;
    body: string;
    timestamp: string;
  };
  slug?: string;
  activityScore?: number;
  category?: string;
}

export interface Message {
  id: string;
  sender: {
    id: string;
    username: string;
    avatar?: string;
  };
  body?: string;
  content?: string;
  timestamp: string;
  reactions?: Record<string, string[]>;
}

interface CommunitiesResponse {
  communities: Community[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}

interface MessagesResponse {
  messages: Message[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}

export interface CommunityChannel {
  id: string;
  name: string;
  slug: string;
  type: string;
  position: number;
}

export interface CommunityDetail extends Community {
  slug: string;
  description: string;
  avatar?: string;
  banner?: string;
  category?: string;
  privacyType?: 'public' | 'private' | 'invite-only';
  xpRequired?: number;
  rules?: string[];
  tags?: string[];
  activityScore?: number;
  inviteCode?: string;
  joinApprovalRequired?: boolean;
  slowModeSeconds?: number;
  channels: CommunityChannel[];
  membership?: {
    role: 'owner' | 'admin' | 'moderator' | 'member';
    joinedAt: string;
    requestStatus: 'approved' | 'pending' | 'rejected';
    muteStatus?: { until?: string; reason?: string };
    banStatus?: { active?: boolean; until?: string; reason?: string };
  } | null;
}

/**
 * Hook to get communities for user's university
 */
export const useCommunities = () => {
  return useInfiniteQuery({
    queryKey: ['communities'],
    queryFn: async ({ pageParam = 1 }) => {
      const response = await httpClient.get<CommunitiesResponse>('/community', {
        params: { page: pageParam, limit: 20 },
      });
      const payload = response.data as any;
      return {
        communities: payload.communities ?? [],
        pagination: payload.pagination ?? {
          page: Number(pageParam),
          limit: 20,
          total: payload.communities?.length ?? 0,
          hasMore: false,
        },
      } as CommunitiesResponse;
    },
    getNextPageParam: (lastPage) => {
      return lastPage.pagination.hasMore ? (lastPage.pagination.page + 1) : undefined;
    },
    initialPageParam: 1,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
};

export const useCommunityDiscovery = () => {
  return useQuery({
    queryKey: ['communityDiscovery'],
    queryFn: async () => {
      const response = await httpClient.get('/community/discover');
      return response.data as { recommended: Community[]; trending: Community[]; nearby: Community[] };
    },
    staleTime: 1000 * 60 * 2,
  });
};

export const useCommunityDetail = (slugOrId: string) => {
  return useQuery({
    queryKey: ['communityDetail', slugOrId],
    queryFn: async () => {
      const response = await httpClient.get(`/community/${slugOrId}`);
      return response.data as { community: CommunityDetail };
    },
    enabled: !!slugOrId,
  });
};

export const useCommunityChannels = (slugOrId: string) => {
  return useQuery({
    queryKey: ['communityChannels', slugOrId],
    queryFn: async () => {
      const response = await httpClient.get(`/community/${slugOrId}/channels`);
      return response.data as { channels: CommunityChannel[] };
    },
    enabled: !!slugOrId,
  });
};

/**
 * Hook to get messages in a specific chat room
 */
export const useChatMessages = (roomId: string) => {
  return useInfiniteQuery({
    queryKey: ['chatMessages', roomId],
    queryFn: async ({ pageParam = 1 }) => {
      const response = await httpClient.get<MessagesResponse>(`/community/${roomId}/messages`, {
        params: { page: pageParam, limit: 50 },
      });
      return response.data;
    },
    getNextPageParam: (lastPage) => {
      return lastPage.pagination.hasMore ? (lastPage.pagination.page + 1) : undefined;
    },
    initialPageParam: 1,
    enabled: !!roomId,
  });
};

export const useCommunityMessages = (slugOrId: string, channelSlug = 'general') => {
  return useInfiniteQuery({
    queryKey: ['communityMessages', slugOrId, channelSlug],
    queryFn: async ({ pageParam = 1 }) => {
      const response = await httpClient.get<MessagesResponse>(`/community/${slugOrId}/messages`, {
        params: { page: pageParam, limit: 40, channelSlug },
      });
      return response.data;
    },
    getNextPageParam: (lastPage) => (lastPage.pagination.hasMore ? lastPage.pagination.page + 1 : undefined),
    initialPageParam: 1,
    enabled: !!slugOrId,
    staleTime: 1000 * 20,
  });
};

/**
 * Hook to send a message (mutation)
 */

export interface SendMessageData {
  slugOrId: string;
  channelId: string;
  content: string;
  messageType?: 'text' | 'image' | 'video' | 'announcement' | 'poll' | 'event' | 'system';
  attachments?: Array<{ url: string; type: 'image' | 'video' | 'file' | 'link'; name?: string }>;
  replyTo?: string;
  mentions?: string[];
}

export const useSendMessage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: SendMessageData) => {
      const response = await httpClient.post(`/community/${data.slugOrId}/messages`, data);
      return response.data;
    },
    onSuccess: (_, variables) => {
      // Invalidate the messages query for this room
      queryClient.invalidateQueries({ queryKey: ['communityMessages', variables.slugOrId] });
    },
  });
};

export const useCreateCommunity = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: any) => {
      const response = await httpClient.post('/community/create', payload);
      return response.data as { community: CommunityDetail };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['communities'] });
      queryClient.invalidateQueries({ queryKey: ['communityDiscovery'] });
    },
  });
};

export const useJoinCommunity = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ slugOrId, inviteCode, message }: { slugOrId: string; inviteCode?: string; message?: string }) => {
      const response = await httpClient.post(`/community/${slugOrId}/join`, { inviteCode, message });
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['communityDetail', variables.slugOrId] });
      queryClient.invalidateQueries({ queryKey: ['communities'] });
      queryClient.invalidateQueries({ queryKey: ['communityDiscovery'] });
    },
  });
};

export const useLeaveCommunity = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (slugOrId: string) => {
      const response = await httpClient.post(`/community/${slugOrId}/leave`);
      return response.data;
    },
    onSuccess: (_, slugOrId) => {
      queryClient.invalidateQueries({ queryKey: ['communityDetail', slugOrId] });
      queryClient.invalidateQueries({ queryKey: ['communities'] });
      queryClient.invalidateQueries({ queryKey: ['communityDiscovery'] });
    },
  });
};

export const useCreateChannel = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ slugOrId, ...payload }: { slugOrId: string; name: string; type: string; permissions?: any }) => {
      const response = await httpClient.post(`/community/${slugOrId}/channels`, payload);
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['communityChannels', variables.slugOrId] });
      queryClient.invalidateQueries({ queryKey: ['communityDetail', variables.slugOrId] });
    },
  });
};

export const useModerateCommunity = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ slugOrId, payload }: { slugOrId: string; payload: any }) => {
      const response = await httpClient.post(`/community/${slugOrId}/moderate`, payload);
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['communityDetail', variables.slugOrId] });
      queryClient.invalidateQueries({ queryKey: ['communityMessages', variables.slugOrId] });
    },
  });
};

export const useReactToCommunityMessage = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ slugOrId, messageId, emoji }: { slugOrId: string; messageId: string; emoji: string }) => {
      const response = await httpClient.post(`/community/${slugOrId}/messages/${messageId}/react`, { emoji });
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['communityMessages', variables.slugOrId] });
    },
  });
};

export const usePinCommunityMessage = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ slugOrId, messageId, pinned = true, reason }: { slugOrId: string; messageId: string; pinned?: boolean; reason?: string }) => {
      const response = await httpClient.post(`/community/${slugOrId}/messages/${messageId}/pin`, { pinned, reason });
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['communityMessages', variables.slugOrId] });
      queryClient.invalidateQueries({ queryKey: ['communityDetail', variables.slugOrId] });
    },
  });
};

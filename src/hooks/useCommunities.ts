import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { httpClient } from '@/lib/api/http';

export interface Community {
  id: string;
  name: string;
  university: string;
  memberCount: number;
  description?: string;
  avatar?: string;
  latestMessage?: {
    sender: string;
    body: string;
    timestamp: string;
  };
}

export interface Message {
  id: string;
  sender: {
    id: string;
    username: string;
    avatar?: string;
  };
  body: string;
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
      return response.data;
    },
    getNextPageParam: (lastPage) => {
      return lastPage.pagination.hasMore ? (lastPage.pagination.page + 1) : undefined;
    },
    initialPageParam: 1,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
};

/**
 * Hook to get messages in a specific chat room
 */
export const useChatMessages = (roomId: string) => {
  return useInfiniteQuery({
    queryKey: ['chatMessages', roomId],
    queryFn: async ({ pageParam = 1 }) => {
      const response = await httpClient.get<MessagesResponse>(`/community/messages/${roomId}`, {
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

/**
 * Hook to send a message (mutation)
 */
import { useMutation, useQueryClient } from '@tanstack/react-query';

export interface SendMessageData {
  roomId: string;
  body: string;
}

export const useSendMessage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: SendMessageData) => {
      const response = await httpClient.post('/community/send-message', data);
      return response.data;
    },
    onSuccess: (_, variables) => {
      // Invalidate the messages query for this room
      queryClient.invalidateQueries({
        queryKey: ['chatMessages', variables.roomId],
      });
    },
  });
};

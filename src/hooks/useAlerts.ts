import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { httpClient } from '@/lib/api/http';

export interface Alert {
  id: string;
  type: 'mention' | 'like' | 'comment' | 'reply' | 'message' | 'follow';
  title: string;
  body: string;
  actor?: {
    id: string;
    username: string;
    avatar?: string;
  };
  actionUrl?: string;
  read: boolean;
  createdAt: string;
}

interface AlertsResponse {
  alerts: Alert[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}

/**
 * Hook for paginated alerts/notifications
 */
export const useAlerts = () => {
  return useInfiniteQuery({
    queryKey: ['alerts'],
    queryFn: async ({ pageParam = 1 }) => {
      const response = await httpClient.get<AlertsResponse>('/alerts', {
        params: { page: pageParam, limit: 15 },
      });
      return response.data;
    },
    getNextPageParam: (lastPage) => {
      return lastPage.pagination.hasMore ? (lastPage.pagination.page + 1) : undefined;
    },
    initialPageParam: 1,
    staleTime: 1000 * 30, // 30 seconds
  });
};

export const useMarkAlertRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (alertId: string) => {
      const response = await httpClient.post(`/alerts/${alertId}/read`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alerts'] });
    },
  });
};

export const useMarkAllAlertsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const response = await httpClient.post('/alerts/read-all');
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alerts'] });
    },
  });
};

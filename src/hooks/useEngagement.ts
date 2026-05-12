import { useMutation } from '@tanstack/react-query';
import { httpClient } from '@/lib/api/http';

export const useTrackEngagement = () => {
  return useMutation({
    mutationFn: async (payload: {
      eventType: 'view_post' | 'view_reel' | 'like' | 'comment' | 'save' | 'share' | 'search' | 'join_community' | 'visit_location' | 'open_app' | 'follow_creator';
      entityType?: string;
      entityId?: string;
      category?: string;
      watchTimeMs?: number;
      dwellTimeMs?: number;
      latitude?: number;
      longitude?: number;
      metadata?: Record<string, any>;
    }) => {
      const response = await httpClient.post('/engagement/track', payload);
      return response.data;
    },
  });
};

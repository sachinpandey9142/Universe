import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { httpClient } from '@/lib/api/http';
import { useAppStore } from '@/store/useAppStore';

export const usePulseDashboard = () => {
  const { campusLatitude, campusLongitude, user, selectedUniversity } = useAppStore();

  return useQuery({
    queryKey: ['pulseDashboard', campusLatitude, campusLongitude, selectedUniversity, user?.id],
    queryFn: async () => {
      const response = await httpClient.get('/pulse', {
        params: { lat: campusLatitude, lng: campusLongitude },
      });
      return response.data as { success: boolean; data: any };
    },
    staleTime: 1000 * 20,
  });
};

export const useTrackPulseEvent = () => {
  const queryClient = useQueryClient();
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
      const response = await httpClient.post('/pulse/track', payload);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pulseDashboard'] });
    },
  });
};

import { useQuery } from '@tanstack/react-query';
import { httpClient } from '@/lib/api/http';
import { useAppStore } from '@/store/useAppStore';

export const usePersonalizedCampusFeed = () => {
  const { campusLatitude, campusLongitude } = useAppStore();

  return useQuery({
    queryKey: ['personalizedCampusFeed', campusLatitude, campusLongitude],
    queryFn: async () => {
      const response = await httpClient.get('/personalization/feed', {
        params: { lat: campusLatitude, lng: campusLongitude, limit: 8 },
      });
      return response.data as { success: boolean; data: any };
    },
    staleTime: 1000 * 30,
  });
};

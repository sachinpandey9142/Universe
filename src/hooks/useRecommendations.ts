import { useQuery } from '@tanstack/react-query';
import { httpClient } from '@/lib/api/http';
import { useAppStore } from '@/store/useAppStore';

export function useRecommendations() {
  const { campusLatitude, campusLongitude } = useAppStore();

  return useQuery({
    queryKey: ['recommendations', campusLatitude, campusLongitude],
    queryFn: async () => {
      const response = await httpClient.get('/feed/recommendations', {
        params: { lat: campusLatitude, lng: campusLongitude, radius: 10 }
      });
      return response.data;
    },
    enabled: !!campusLatitude && !!campusLongitude,
    staleTime: 1000 * 60 * 15, // 15 mins
  });
}

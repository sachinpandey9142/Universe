import { useQuery } from '@tanstack/react-query';
import { httpClient } from '@/lib/api/http';

export interface UniversitySuggestion {
  source: 'db' | 'nominatim';
  nominatimPlaceId: number;
  name: string;
  shortName: string;
  address: string;
  city: string;
  state: string;
  country: string;
  latitude: number | string;
  longitude: number | string;
  verified?: boolean;
}

interface SearchResponse {
  results: UniversitySuggestion[];
}

/**
 * Debounced university search hook.
 * Fetches from /api/v1/universities/search?q=...
 */
export function useUniversitySearch(query: string, enabled = true) {
  return useQuery({
    queryKey: ['universitySearch', query],
    queryFn: async () => {
      if (query.trim().length < 2) return { results: [] };
      const response = await httpClient.get<SearchResponse>('/universities/search', {
        params: { q: query.trim() },
      });
      return response.data;
    },
    enabled: enabled && query.trim().length >= 2,
    staleTime: 1000 * 60 * 30, // 30 min — search results rarely change
    placeholderData: { results: [] },
  });
}

/**
 * Fetch universities near user's current GPS location.
 */
export function useNearbyUniversities(latitude?: number, longitude?: number) {
  return useQuery({
    queryKey: ['nearbyUniversities', latitude, longitude],
    queryFn: async () => {
      const response = await httpClient.get('/universities/nearby', {
        params: { lat: latitude, lng: longitude, radius: 50 },
      });
      return response.data as { results: UniversitySuggestion[] };
    },
    enabled: latitude !== undefined && longitude !== undefined,
    staleTime: 1000 * 60 * 60, // 1 hour
  });
}

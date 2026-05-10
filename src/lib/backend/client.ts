import { alerts, communities, posts, trendingPlaces, universities } from '@/data/mock';
import { api } from '../api/http';

export type BackendProvider = 'api' | 'mock';

type ApiResponse<T> = {
  success: boolean;
  items?: T;
  item?: T;
};

export type CampusHubBackend = {
  provider: BackendProvider;
  getExploreFeed: () => Promise<typeof posts>;
  getTrendingPlaces: () => Promise<typeof trendingPlaces>;
  getCommunities: () => Promise<typeof communities>;
  getAlerts: () => Promise<typeof alerts>;
  getUniversities: () => Promise<typeof universities>;
};

const provider = (process.env.EXPO_PUBLIC_BACKEND_PROVIDER as BackendProvider | undefined) ?? 'api';

async function fetchOrFallback<T>(path: string, fallback: T): Promise<T> {
  try {
    const response = await api.get<ApiResponse<T>>(path);
    return response.data.items ?? response.data.item ?? fallback;
  } catch {
    return fallback;
  }
}

export const campusHubBackend: CampusHubBackend = {
  provider,
  async getExploreFeed() {
    return fetchOrFallback('/feed', posts);
  },
  async getTrendingPlaces() {
    return fetchOrFallback('/feed/trending-hostels', trendingPlaces);
  },
  async getCommunities() {
    return fetchOrFallback('/community', communities);
  },
  async getAlerts() {
    return fetchOrFallback('/alerts', alerts);
  },
  async getUniversities() {
    return fetchOrFallback('/feed/universities', universities);
  },
};

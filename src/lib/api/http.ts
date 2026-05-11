import axios, { AxiosError } from 'axios';
import { tokenStorage } from '@/lib/auth/tokenStorage';

export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

export const httpClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Flag to prevent multiple token refresh attempts
let isRefreshing = false;
let refreshPromise: Promise<void> | null = null;

/**
 * Request interceptor - Add auth token to headers
 */
httpClient.interceptors.request.use(
  async (config) => {
    const token = await tokenStorage.getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Response interceptor - Handle 401 and token refresh
 */
httpClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as any;

    // Only retry once per request
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      if (!isRefreshing) {
        isRefreshing = true;
        refreshPromise = refreshTokenAndRetry();
      }

      if (refreshPromise) {
        await refreshPromise;
        return httpClient(originalRequest);
      }
    }

    return Promise.reject(error);
  }
);

/**
 * Refresh token and clear if failed
 */
async function refreshTokenAndRetry() {
  try {
    const refreshToken = await tokenStorage.getRefreshToken();
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
      refreshToken,
    });

    await tokenStorage.saveTokens({
      accessToken: response.data.accessToken,
      refreshToken: response.data.refreshToken,
      expiresIn: response.data.expiresIn,
    });
  } catch (error) {
    // Clear tokens on refresh failure
    await tokenStorage.clearTokens();
    throw error;
  } finally {
    isRefreshing = false;
    refreshPromise = null;
  }
}

export { httpClient as api };

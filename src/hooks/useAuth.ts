import { useMutation, useQuery } from '@tanstack/react-query';
import { useCallback } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { tokenStorage } from '@/lib/auth/tokenStorage';
import { httpClient } from '@/lib/api/http';

// ---- Types ----

export interface AuthUser {
  id: string;
  email: string;
  username: string;
  fullName: string;
  universityId: string;
  universityName: string;
  universityShortName: string;
  campusLatitude: number | null;
  campusLongitude: number | null;
  city: string;
  state: string;
  role: string;
  xp: number;
  credibilityScore: number;
  level: string;
  avatarUrl?: string;
}

interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: AuthUser;
}

interface LoginData {
  email: string;
  password: string;
}

interface SignupData {
  email: string;
  password: string;
  username: string;
  fullName: string;
  universityId: string;
  universityName: string;
  universityShortName?: string;
  universityAddress?: string;
  universityCity: string;
  universityState?: string;
  universityCountry?: string;
  universityLatitude: number;
  universityLongitude: number;
  nominatimPlaceId?: number;
}

// ---- Hook ----

export const useAuth = () => {
  const setUser = useAppStore((state) => state.setUser);
  const setIsAuthenticated = useAppStore((state) => state.setIsAuthenticated);
  const setUniversity = useAppStore((state) => state.setUniversity);
  const user = useAppStore((state) => state.user);

  const persistAuth = useCallback(async (data: AuthResponse) => {
    await tokenStorage.saveTokens({
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
      expiresIn: data.expiresIn,
    });
    setUser(data.user);
    setIsAuthenticated(true);
    // Sync selected university into global store
    if (data.user.universityShortName || data.user.universityName) {
      setUniversity(data.user.universityShortName || data.user.universityName);
    }
  }, [setUser, setIsAuthenticated, setUniversity]);

  const loginMutation = useMutation({
    mutationFn: async (data: LoginData) => {
      const response = await httpClient.post<AuthResponse>('/auth/login', data);
      return response.data;
    },
    onSuccess: persistAuth,
    onError: (error) => console.error('Login failed:', error),
  });

  const signupMutation = useMutation({
    mutationFn: async (data: SignupData) => {
      const response = await httpClient.post<AuthResponse>('/auth/signup', data);
      return response.data;
    },
    onSuccess: persistAuth,
    onError: (error) => console.error('Signup failed:', error),
  });

  const refreshTokenMutation = useMutation({
    mutationFn: async () => {
      const refreshToken = await tokenStorage.getRefreshToken();
      if (!refreshToken) throw new Error('No refresh token available');
      const response = await httpClient.post<AuthResponse>('/auth/refresh', { refreshToken });
      return response.data;
    },
    onSuccess: persistAuth,
  });

  const performLogout = useCallback(async () => {
    try {
      await httpClient.post('/auth/logout');
    } catch (error) {
      console.error('Logout request failed:', error);
    } finally {
      await tokenStorage.clearTokens();
      setUser(null);
      setIsAuthenticated(false);
    }
  }, [setUser, setIsAuthenticated]);

  const logoutMutation = useMutation({ mutationFn: performLogout });

  const { data: authStatus } = useQuery({
    queryKey: ['auth-status'],
    queryFn: async () => {
      const tokens = await tokenStorage.getTokens();
      if (!tokens) return { isAuthenticated: false };
      try {
        const response = await httpClient.get<AuthUser>('/auth/me');
        setUser(response.data);
        setIsAuthenticated(true);
        if (response.data.universityShortName || response.data.universityName) {
          setUniversity(response.data.universityShortName || response.data.universityName);
        }
        return { isAuthenticated: true, user: response.data };
      } catch {
        await tokenStorage.clearTokens();
        return { isAuthenticated: false };
      }
    },
    staleTime: 1000 * 60 * 10,
  });

  return {
    login: loginMutation.mutate,
    loginAsync: loginMutation.mutateAsync,
    isLoggingIn: loginMutation.isPending,
    loginError: loginMutation.error,

    signup: signupMutation.mutate,
    signupAsync: signupMutation.mutateAsync,
    isSigningUp: signupMutation.isPending,
    signupError: signupMutation.error,

    refreshToken: refreshTokenMutation.mutate,
    isRefreshingToken: refreshTokenMutation.isPending,

    logout: logoutMutation.mutate,
    logoutAsync: logoutMutation.mutateAsync,
    isLoggingOut: logoutMutation.isPending,

    isAuthenticated: authStatus?.isAuthenticated ?? user !== null,
    user,
  };
};

import { useMutation, useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { useCallback } from 'react';
import { useAppStore } from '~/store/useAppStore';
import { tokenStorage } from '~/lib/auth/tokenStorage';
import { httpClient } from '~/lib/api/http';

interface SignupData {
  email: string;
  password: string;
  username: string;
  universityId: string;
}

interface LoginData {
  email: string;
  password: string;
}

interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: {
    id: string;
    email: string;
    username: string;
    university: string;
    avatar?: string;
    xp: number;
    level: number;
  };
}

interface VerifyOtpData {
  email: string;
  otp: string;
}

export const useAuth = () => {
  const { setUser, setIsAuthenticated, user } = useAppStore();

  /**
   * Login mutation
   */
  const loginMutation = useMutation({
    mutationFn: async (data: LoginData) => {
      const response = await httpClient.post<AuthResponse>('/auth/login', data);
      return response.data;
    },
    onSuccess: async (data) => {
      await tokenStorage.saveTokens({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        expiresIn: data.expiresIn,
      });
      setUser(data.user);
      setIsAuthenticated(true);
    },
    onError: (error) => {
      console.error('Login failed:', error);
    },
  });

  /**
   * Signup mutation
   */
  const signupMutation = useMutation({
    mutationFn: async (data: SignupData) => {
      const response = await httpClient.post<AuthResponse>('/auth/signup', data);
      return response.data;
    },
    onSuccess: async (data) => {
      await tokenStorage.saveTokens({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        expiresIn: data.expiresIn,
      });
      setUser(data.user);
      setIsAuthenticated(true);
    },
    onError: (error) => {
      console.error('Signup failed:', error);
    },
  });

  /**
   * OTP verification mutation
   */
  const verifyOtpMutation = useMutation({
    mutationFn: async (data: VerifyOtpData) => {
      const response = await httpClient.post<AuthResponse>('/auth/verify-otp', data);
      return response.data;
    },
    onSuccess: async (data) => {
      await tokenStorage.saveTokens({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        expiresIn: data.expiresIn,
      });
      setUser(data.user);
      setIsAuthenticated(true);
    },
  });

  /**
   * Refresh token mutation
   */
  const refreshTokenMutation = useMutation({
    mutationFn: async () => {
      const refreshToken = await tokenStorage.getRefreshToken();
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }

      const response = await httpClient.post<AuthResponse>('/auth/refresh', {
        refreshToken,
      });
      return response.data;
    },
    onSuccess: async (data) => {
      await tokenStorage.saveTokens({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        expiresIn: data.expiresIn,
      });
      setUser(data.user);
    },
  });

  /**
   * Logout function
   */
  const logout = useCallback(async () => {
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

  /**
   * Logout mutation (for consistency with other mutations)
   */
  const logoutMutation = useMutation({
    mutationFn: logout,
  });

  /**
   * Check if user is authenticated and restore session
   */
  const { data: authStatus } = useQuery({
    queryKey: ['auth-status'],
    queryFn: async () => {
      const tokens = await tokenStorage.getTokens();
      if (!tokens) {
        return { isAuthenticated: false };
      }

      try {
        const response = await httpClient.get('/auth/me');
        setUser(response.data);
        setIsAuthenticated(true);
        return { isAuthenticated: true, user: response.data };
      } catch (error) {
        await tokenStorage.clearTokens();
        return { isAuthenticated: false };
      }
    },
    staleTime: 1000 * 60 * 10, // 10 minutes
  });

  return {
    // Mutations
    login: loginMutation.mutate,
    loginAsync: loginMutation.mutateAsync,
    isLoggingIn: loginMutation.isPending,
    loginError: loginMutation.error,

    signup: signupMutation.mutate,
    signupAsync: signupMutation.mutateAsync,
    isSigningUp: signupMutation.isPending,
    signupError: signupMutation.error,

    verifyOtp: verifyOtpMutation.mutate,
    verifyOtpAsync: verifyOtpMutation.mutateAsync,
    isVerifyingOtp: verifyOtpMutation.isPending,
    verifyOtpError: verifyOtpMutation.error,

    refreshToken: refreshTokenMutation.mutate,
    refreshTokenAsync: refreshTokenMutation.mutateAsync,
    isRefreshingToken: refreshTokenMutation.isPending,

    logout: logoutMutation.mutate,
    logoutAsync: logoutMutation.mutateAsync,
    isLoggingOut: logoutMutation.isPending,

    // Status
    isAuthenticated: authStatus?.isAuthenticated ?? user !== null,
    user,
  };
};

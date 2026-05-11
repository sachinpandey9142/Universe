import AsyncStorage from '@react-native-async-storage/async-storage';
import { createJSONStorage, persist } from 'zustand/middleware';
import { create } from 'zustand';
import type { ThemeName } from '@/theme/tokens';

type AuthStage = 'splash' | 'onboarding' | 'auth' | 'verified' | 'ready';

type AppState = {
  theme: ThemeName;
  onboardingComplete: boolean;
  authStage: AuthStage;

  // University & Location
  selectedUniversity: string;        // Short name, e.g. "LPU"
  selectedUniversityFull: string;    // Full name, e.g. "Lovely Professional University"
  campusLatitude: number | null;
  campusLongitude: number | null;
  userCity: string;
  userState: string;

  // User profile
  user: any | null;
  isAuthenticated: boolean;
  username: string;
  xp: number;
  credibility: number;

  // App preferences
  isOnline: boolean;
  notificationsEnabled: boolean;

  // Actions
  setTheme: (theme: ThemeName) => void;
  completeOnboarding: () => void;
  setAuthStage: (stage: AuthStage) => void;
  setUniversity: (shortName: string, fullName?: string) => void;
  setCampusLocation: (lat: number, lng: number) => void;
  setUserCity: (city: string, state?: string) => void;
  setUsername: (username: string) => void;
  addXp: (amount: number) => void;
  setCredibility: (value: number) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  toggleOnline: () => void;
  setUser: (user: any | null) => void;
  setIsAuthenticated: (isAuthenticated: boolean) => void;
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      theme: 'dark',
      onboardingComplete: false,
      authStage: 'splash',
      selectedUniversity: '',
      selectedUniversityFull: '',
      campusLatitude: null,
      campusLongitude: null,
      userCity: '',
      userState: '',
      user: null,
      isAuthenticated: false,
      username: '',
      xp: 0,
      credibility: 0,
      isOnline: true,
      notificationsEnabled: true,

      setTheme: (theme) => set({ theme }),
      completeOnboarding: () => set({ onboardingComplete: true, authStage: 'verified' }),
      setAuthStage: (authStage) => set({ authStage }),
      setUniversity: (shortName, fullName) =>
        set({ selectedUniversity: shortName, selectedUniversityFull: fullName ?? shortName }),
      setCampusLocation: (lat, lng) => set({ campusLatitude: lat, campusLongitude: lng }),
      setUserCity: (city, state) => set({ userCity: city, userState: state ?? '' }),
      setUsername: (username) => set({ username }),
      addXp: (amount) => set((state) => ({ xp: state.xp + amount })),
      setCredibility: (credibility) => set({ credibility }),
      setNotificationsEnabled: (notificationsEnabled) => set({ notificationsEnabled }),
      toggleOnline: () => set((state) => ({ isOnline: !state.isOnline })),
      setUser: (user) => {
        if (!user) {
          set({ user: null, isAuthenticated: false, username: '', selectedUniversity: '', campusLatitude: null, campusLongitude: null });
          return;
        }
        set({
          user,
          username: user.username ?? '',
          selectedUniversity: user.universityShortName ?? user.universityName ?? '',
          selectedUniversityFull: user.universityName ?? '',
          campusLatitude: user.campusLatitude ?? null,
          campusLongitude: user.campusLongitude ?? null,
          userCity: user.city ?? '',
          userState: user.state ?? '',
        });
      },
      setIsAuthenticated: (isAuthenticated) => set({ isAuthenticated }),
    }),
    {
      name: 'campushub-state',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        theme: state.theme,
        onboardingComplete: state.onboardingComplete,
        selectedUniversity: state.selectedUniversity,
        selectedUniversityFull: state.selectedUniversityFull,
        campusLatitude: state.campusLatitude,
        campusLongitude: state.campusLongitude,
        userCity: state.userCity,
        userState: state.userState,
        username: state.username,
        xp: state.xp,
        credibility: state.credibility,
        notificationsEnabled: state.notificationsEnabled,
      }),
    }
  )
);

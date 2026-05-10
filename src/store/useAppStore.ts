import AsyncStorage from '@react-native-async-storage/async-storage';
import { createJSONStorage, persist } from 'zustand/middleware';
import { create } from 'zustand';
import type { ThemeName } from '@/theme/tokens';

type AuthStage = 'splash' | 'onboarding' | 'auth' | 'verified' | 'ready';

type AppState = {
  theme: ThemeName;
  onboardingComplete: boolean;
  authStage: AuthStage;
  selectedUniversity: string;
  username: string;
  xp: number;
  credibility: number;
  isOnline: boolean;
  notificationsEnabled: boolean;
  setTheme: (theme: ThemeName) => void;
  completeOnboarding: () => void;
  setAuthStage: (stage: AuthStage) => void;
  setUniversity: (university: string) => void;
  setUsername: (username: string) => void;
  addXp: (amount: number) => void;
  setCredibility: (value: number) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  toggleOnline: () => void;
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      theme: 'dark',
      onboardingComplete: false,
      authStage: 'splash',
      selectedUniversity: 'LPU',
      username: '',
      xp: 320,
      credibility: 92,
      isOnline: true,
      notificationsEnabled: true,
      setTheme: (theme) => set({ theme }),
      completeOnboarding: () => set({ onboardingComplete: true, authStage: 'verified' }),
      setAuthStage: (authStage) => set({ authStage }),
      setUniversity: (selectedUniversity) => set({ selectedUniversity }),
      setUsername: (username) => set({ username }),
      addXp: (amount) => set((state) => ({ xp: state.xp + amount })),
      setCredibility: (credibility) => set({ credibility }),
      setNotificationsEnabled: (notificationsEnabled) => set({ notificationsEnabled }),
      toggleOnline: () => set((state) => ({ isOnline: !state.isOnline })),
    }),
    {
      name: 'campushub-state',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        theme: state.theme,
        onboardingComplete: state.onboardingComplete,
        selectedUniversity: state.selectedUniversity,
        username: state.username,
        xp: state.xp,
        credibility: state.credibility,
        notificationsEnabled: state.notificationsEnabled,
      }),
    }
  )
);

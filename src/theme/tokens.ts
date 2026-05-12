export const lightTheme = {
  name: 'light',
  background: '#F8F9FA',
  surface: '#FFFFFF',
  surfaceMuted: '#EEF2FF',
  text: '#0F172A',
  textMuted: '#64748B',
  accent: '#4F46E5',
  accentSoft: 'rgba(79, 70, 229, 0.12)',
  success: '#14B8A6',
  warning: '#F59E0B',
  danger: '#EF4444',
  border: 'rgba(15, 23, 42, 0.08)',
  cardRadius: 24,
  shadow: 'rgba(15, 23, 42, 0.08)',
};

export const darkTheme = {
  name: 'dark',
  background: '#0B0B0B',
  surface: 'rgba(255, 255, 255, 0.06)',
  surfaceMuted: 'rgba(255, 255, 255, 0.08)',
  text: '#F8FAFC',
  textMuted: '#94A3B8',
  accent: '#00D4FF',
  accentSoft: 'rgba(0, 212, 255, 0.16)',
  success: '#2DD4BF',
  warning: '#FBBF24',
  danger: '#F87171',
  border: 'rgba(255, 255, 255, 0.12)',
  cardRadius: 24,
  shadow: 'rgba(0, 0, 0, 0.45)',
};

export const campusGradient = ['#4F46E5', '#7C3AED', '#06B6D4'] as const;
export const campusGlow = ['rgba(79, 70, 229, 0.36)', 'rgba(0, 212, 255, 0.22)'] as const;

export type ThemeName = 'light' | 'dark';

export const xpLevels = [
  { title: 'Freshman', threshold: 0 },
  { title: 'Explorer', threshold: 150 },
  { title: 'Insider', threshold: 400 },
  { title: 'Campus Guide', threshold: 850 },
  { title: 'City Master', threshold: 1500 },
];

export function getTheme(name: ThemeName) {
  return name === 'dark' ? darkTheme : lightTheme;
}

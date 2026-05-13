export const lightTheme = {
  name: 'light' as const,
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
  name: 'dark' as const,
  background: '#050505',
  surface: 'rgba(255, 255, 255, 0.04)',
  surfaceMuted: 'rgba(255, 255, 255, 0.06)',
  text: '#FFFFFF',
  textMuted: 'rgba(255, 255, 255, 0.45)',
  accent: '#00CFFF',
  accentSoft: 'rgba(0, 207, 255, 0.12)',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  border: 'rgba(255, 255, 255, 0.07)',
  cardRadius: 24,
  shadow: 'rgba(0, 0, 0, 0.6)',
};

export const campusGradient = ['#00CFFF', '#7C3AED', '#06B6D4'];
export const campusGlow = ['rgba(0, 207, 255, 0.25)', 'rgba(0, 207, 255, 0.10)'];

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

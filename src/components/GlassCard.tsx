import type { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';

export function GlassCard({ children, style }: PropsWithChildren<{ style?: any }>) {
  const theme = getTheme(useAppStore((state) => state.theme));

  return (
    <View style={[styles.shell, { borderColor: theme.border, shadowColor: theme.shadow }, style]}>
      <BlurView intensity={theme.name === 'dark' ? 36 : 16} tint={theme.name === 'dark' ? 'dark' : 'light'} style={StyleSheet.absoluteFillObject} />
      <View style={{ backgroundColor: theme.name === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.88)', flex: 1 }}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    borderWidth: 1,
    borderRadius: 24,
    overflow: 'hidden',
    shadowOpacity: 0.12,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 14 },
    elevation: 6,
  },
});

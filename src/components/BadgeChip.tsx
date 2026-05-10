import { Text, View } from 'react-native';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';

export function BadgeChip({ label, active = true }: { label: string; active?: boolean }) {
  const theme = getTheme(useAppStore((state) => state.theme));

  return (
    <View style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: active ? theme.accentSoft : theme.surface, borderWidth: 1, borderColor: theme.border }}>
      <Text style={{ color: active ? theme.accent : theme.textMuted, fontFamily: 'Inter_600SemiBold', fontSize: 12 }}>{label}</Text>
    </View>
  );
}

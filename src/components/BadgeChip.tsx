import { Text, View } from 'react-native';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';

type ChipColor = 'purple' | 'green' | 'orange' | 'cyan' | 'red' | 'blue';

const colorMap: Record<ChipColor, { bg: string; text: string; border: string }> = {
  purple: { bg: 'rgba(139,92,246,0.15)', text: '#8B5CF6', border: 'rgba(139,92,246,0.25)' },
  green: { bg: 'rgba(16,185,129,0.15)', text: '#10B981', border: 'rgba(16,185,129,0.25)' },
  orange: { bg: 'rgba(245,158,11,0.15)', text: '#F59E0B', border: 'rgba(245,158,11,0.25)' },
  cyan: { bg: 'rgba(0,207,255,0.15)', text: '#00CFFF', border: 'rgba(0,207,255,0.25)' },
  red: { bg: 'rgba(239,68,68,0.15)', text: '#EF4444', border: 'rgba(239,68,68,0.25)' },
  blue: { bg: 'rgba(59,130,246,0.15)', text: '#3B82F6', border: 'rgba(59,130,246,0.25)' },
};

export function BadgeChip({
  label,
  active = true,
  color,
}: {
  label: string;
  active?: boolean;
  color?: ChipColor;
}) {
  const theme = getTheme(useAppStore((state) => state.theme));

  if (color && colorMap[color]) {
    const c = colorMap[color];
    return (
      <View style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: c.bg, borderWidth: 1, borderColor: c.border }}>
        <Text style={{ color: c.text, fontFamily: 'Inter_600SemiBold', fontSize: 11 }}>{label}</Text>
      </View>
    );
  }

  return (
    <View style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: active ? theme.accentSoft : theme.surface, borderWidth: 1, borderColor: theme.border }}>
      <Text style={{ color: active ? theme.accent : theme.textMuted, fontFamily: 'Inter_600SemiBold', fontSize: 12 }}>{label}</Text>
    </View>
  );
}

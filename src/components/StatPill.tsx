import { Text, View } from 'react-native';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';

export function StatPill({ label, value }: { label: string; value: string }) {
  const theme = getTheme(useAppStore((state) => state.theme));

  return (
    <View style={{ flex: 1, padding: 14, borderRadius: 18, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, alignItems: 'center' }}>
      <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 18 }}>{value}</Text>
      <Text style={{ color: theme.textMuted, fontFamily: 'Inter_500Medium', fontSize: 12, marginTop: 4 }}>{label}</Text>
    </View>
  );
}

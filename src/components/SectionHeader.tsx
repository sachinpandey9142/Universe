import { Text, View } from 'react-native';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';

export function SectionHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: string }) {
  const theme = getTheme(useAppStore((state) => state.theme));

  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 14 }}>
      <View style={{ flex: 1, paddingRight: 12 }}>
        <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 20 }}>{title}</Text>
        {subtitle ? <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', marginTop: 4, lineHeight: 18 }}>{subtitle}</Text> : null}
      </View>
      {action ? <Text style={{ color: theme.accent, fontFamily: 'Inter_600SemiBold' }}>{action}</Text> : null}
    </View>
  );
}

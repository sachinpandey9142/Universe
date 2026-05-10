import { Link } from 'expo-router';
import { Text, View } from 'react-native';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';

export default function NotFoundScreen() {
  const theme = getTheme(useAppStore((state) => state.theme));

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.background, padding: 24 }}>
      <Text style={{ color: theme.text, fontSize: 24, fontFamily: 'Montserrat_700Bold' }}>Page not found</Text>
      <Text style={{ color: theme.textMuted, marginTop: 12, textAlign: 'center', fontFamily: 'Inter_400Regular' }}>
        The route you opened does not exist in this CampusHub prototype.
      </Text>
      <Link href="/(tabs)/explore" style={{ marginTop: 20, color: theme.accent, fontFamily: 'Inter_600SemiBold' }}>
        Go back to Explore
      </Link>
    </View>
  );
}

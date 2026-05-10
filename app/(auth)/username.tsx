import { router } from 'expo-router';
import { Pressable, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppStore } from '@/store/useAppStore';
import { campusGradient, getTheme } from '@/theme/tokens';

export default function UsernameScreen() {
  const theme = getTheme(useAppStore((state) => state.theme));
  const completeOnboarding = useAppStore((state) => state.completeOnboarding);

  return (
    <View style={{ flex: 1, backgroundColor: theme.background, padding: 24, justifyContent: 'center', gap: 18 }}>
      <View>
        <Text style={{ color: theme.text, fontSize: 32, fontFamily: 'Montserrat_700Bold' }}>Create username</Text>
        <Text style={{ color: theme.textMuted, marginTop: 10, fontFamily: 'Inter_400Regular' }}>Pick the handle students will see on your posts and reviews.</Text>
      </View>

      <View style={{ padding: 16, borderRadius: 20, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border }}>
        <TextInput placeholder="@yourhandle" placeholderTextColor={theme.textMuted} style={{ color: theme.text, fontSize: 16, fontFamily: 'Inter_400Regular' }} />
      </View>

      <Pressable onPress={() => {
        completeOnboarding();
        router.replace('/(tabs)/explore');
      }}>
        <LinearGradient colors={campusGradient} style={{ borderRadius: 20, paddingVertical: 16, alignItems: 'center' }}>
          <Text style={{ color: '#fff', fontFamily: 'Montserrat_700Bold' }}>Enter CampusHub</Text>
        </LinearGradient>
      </Pressable>
    </View>
  );
}

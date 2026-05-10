import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '@/store/useAppStore';
import { campusGradient, getTheme } from '@/theme/tokens';

const cards = [
  { icon: 'people-outline', title: 'Peer-trusted discovery', description: 'See hostels, food, and local services through student voices.' },
  { icon: 'location-outline', title: 'Hyperlocal by design', description: 'Find the best options near your campus, hostel, or current location.' },
  { icon: 'trophy-outline', title: 'Gamified trust layer', description: 'Earn XP, badges, and credibility for helpful contributions.' },
];

export default function OnboardingScreen() {
  const theme = getTheme(useAppStore((state) => state.theme));

  return (
    <LinearGradient colors={[theme.background, '#111827', '#0F172A']} style={{ flex: 1, padding: 24, justifyContent: 'space-between' }}>
      <View style={{ paddingTop: 44 }}>
        <Text style={{ color: theme.text, fontSize: 14, fontFamily: 'Inter_500Medium', letterSpacing: 1.2, textTransform: 'uppercase' }}>CampusHub</Text>
        <Text style={{ color: theme.text, fontSize: 40, lineHeight: 44, marginTop: 14, fontFamily: 'Montserrat_700Bold', maxWidth: 320 }}>
          Discover student life around your campus.
        </Text>
        <Text style={{ color: theme.textMuted, marginTop: 14, fontFamily: 'Inter_400Regular', fontSize: 16, lineHeight: 24, maxWidth: 320 }}>
          Premium social discovery for hostels, food, events, rentals, and trusted student insights.
        </Text>
      </View>

      <View style={{ gap: 14 }}>
        {cards.map((card) => (
          <View key={card.title} style={{ flexDirection: 'row', gap: 14, padding: 16, borderRadius: 24, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border }}>
            <View style={{ width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.accentSoft }}>
              <Ionicons name={card.icon as any} size={22} color={theme.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: theme.text, fontFamily: 'Montserrat_600SemiBold', fontSize: 16 }}>{card.title}</Text>
              <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', marginTop: 4, lineHeight: 20 }}>{card.description}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={{ gap: 12, paddingBottom: 18 }}>
        <Pressable onPress={() => router.push('/(auth)/login')}>
          <LinearGradient colors={campusGradient} style={{ borderRadius: 20, paddingVertical: 16, alignItems: 'center' }}>
            <Text style={{ color: '#fff', fontFamily: 'Montserrat_700Bold', fontSize: 16 }}>Get started</Text>
          </LinearGradient>
        </Pressable>
        <Pressable onPress={() => router.push('/(auth)/signup')} style={{ paddingVertical: 16, alignItems: 'center' }}>
          <Text style={{ color: theme.text, fontFamily: 'Inter_600SemiBold', fontSize: 15 }}>I already have an account</Text>
        </Pressable>
      </View>
    </LinearGradient>
  );
}

import { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppStore } from '@/store/useAppStore';
import { tokenStorage } from '@/lib/auth/tokenStorage';
import { campusGradient, getTheme } from '@/theme/tokens';

export default function SplashScreen() {
  const theme = getTheme(useAppStore((state) => state.theme));
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const hasTokens = await tokenStorage.hasTokens();
        await new Promise((resolve) => setTimeout(resolve, 1000));
        if (hasTokens) router.replace('/(tabs)/explore');
        else router.replace('/(auth)/onboarding');
      } catch (error) {
        console.error('Auth check failed:', error);
        router.replace('/(auth)/onboarding');
      } finally {
        setIsChecking(false);
      }
    };
    checkAuth();
  }, []);

  return (
    <LinearGradient colors={[theme.background, '#0A0A0A', '#050505']} style={{ flex: 1 }}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 }}>
        <View
          style={{
            width: 92,
            height: 92,
            borderRadius: 28,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 20,
            backgroundColor: 'rgba(0,207,255,0.1)',
            borderWidth: 1,
            borderColor: 'rgba(0,207,255,0.2)',
          }}
        >
          <Text style={{ color: theme.accent, fontFamily: 'Montserrat_700Bold', fontSize: 36, letterSpacing: -1 }}>uV</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
          <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 34, letterSpacing: -0.6 }}>
            uni
          </Text>
          <Text style={{ color: theme.accent, fontFamily: 'Montserrat_700Bold', fontSize: 34, letterSpacing: -0.6 }}>
            Verse
          </Text>
        </View>
        <Text
          style={{
            color: theme.textMuted,
            fontFamily: 'Inter_400Regular',
            fontSize: 15,
            textAlign: 'center',
            marginTop: 12,
            maxWidth: 280,
          }}
        >
          The student campus network — posts, events, discussions, and campus life.
        </Text>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 28 }}>
          {campusGradient.map((color) => (
            <View key={color} style={{ width: 10, height: 10, borderRadius: 999, backgroundColor: color }} />
          ))}
        </View>
        {isChecking && <ActivityIndicator style={{ marginTop: 24 }} size="small" color={theme.accent} />}
      </View>
    </LinearGradient>
  );
}

import { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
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
        
        // Simulate a minimum splash screen duration
        await new Promise((resolve) => setTimeout(resolve, 1000));

        if (hasTokens) {
          // User is logged in, redirect to the main Pulse screen
          router.replace('/(tabs)/pulse');
        } else {
          // User is not logged in, show onboarding
          router.replace('/(auth)/onboarding');
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        // On error, show onboarding
        router.replace('/(auth)/onboarding');
      } finally {
        setIsChecking(false);
      }
    };

    checkAuth();
  }, []);

  return (
    <LinearGradient colors={[theme.background, '#111827', '#0F172A']} style={{ flex: 1 }}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 }}>
        <View
          style={{
            width: 92,
            height: 92,
            borderRadius: 28,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 20,
            backgroundColor: theme.accentSoft,
            borderWidth: 1,
            borderColor: theme.border,
          }}
        >
          <Ionicons name="location" size={42} color={theme.accent} />
        </View>
        <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 34, letterSpacing: -0.6 }}>
          uniVerse
        </Text>
        <Text
          style={{
            color: theme.textMuted,
            fontFamily: 'Inter_400Regular',
            fontSize: 15,
            textAlign: 'center',
            marginTop: 12,
            maxWidth: 260,
          }}
        >
          Student-powered discovery for hostels, food, events, and everyday campus life.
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

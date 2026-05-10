import { router } from 'expo-router';
import { Pressable, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppStore } from '@/store/useAppStore';
import { campusGradient, getTheme } from '@/theme/tokens';

export default function OtpScreen() {
  const theme = getTheme(useAppStore((state) => state.theme));

  return (
    <View style={{ flex: 1, backgroundColor: theme.background, padding: 24, justifyContent: 'center', gap: 18 }}>
      <View>
        <Text style={{ color: theme.text, fontSize: 32, fontFamily: 'Montserrat_700Bold' }}>Verify your phone</Text>
        <Text style={{ color: theme.textMuted, marginTop: 10, fontFamily: 'Inter_400Regular' }}>Enter the 6-digit code sent to your device.</Text>
      </View>

      <View style={{ flexDirection: 'row', gap: 12, justifyContent: 'space-between' }}>
        {Array.from({ length: 6 }).map((_, index) => (
          <View key={index} style={{ width: 48, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border }}>
            <TextInput keyboardType="number-pad" maxLength={1} style={{ color: theme.text, fontSize: 20, fontFamily: 'Montserrat_700Bold', textAlign: 'center' }} />
          </View>
        ))}
      </View>

      <Pressable onPress={() => router.push('/(auth)/university')}>
        <LinearGradient colors={campusGradient} style={{ borderRadius: 20, paddingVertical: 16, alignItems: 'center' }}>
          <Text style={{ color: '#fff', fontFamily: 'Montserrat_700Bold' }}>Verify and continue</Text>
        </LinearGradient>
      </Pressable>
    </View>
  );
}

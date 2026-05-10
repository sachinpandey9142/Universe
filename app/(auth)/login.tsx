import { router } from 'expo-router';
import { Pressable, Text, TextInput, View, ActivityIndicator, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { useAuth } from '@/hooks/useAuth';
import { campusGradient, getTheme } from '@/theme/tokens';

export default function LoginScreen() {
  const theme = getTheme(useAppStore((state) => state.theme));
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, isLoggingIn, loginError } = useAuth();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter email and password');
      return;
    }

    login(
      { email, password },
      {
        onSuccess: () => {
          router.replace('/(tabs)/explore');
        },
        onError: (error: any) => {
          Alert.alert('Login failed', error?.message || 'Invalid credentials');
        },
      }
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.background, padding: 24, justifyContent: 'center', gap: 18 }}>
      <View>
        <Text style={{ color: theme.text, fontSize: 34, fontFamily: 'Montserrat_700Bold' }}>Welcome back</Text>
        <Text style={{ color: theme.textMuted, marginTop: 10, fontFamily: 'Inter_400Regular' }}>
          Use email to continue.
        </Text>
      </View>

      <View style={{ gap: 12 }}>
        <View style={{ padding: 16, borderRadius: 20, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border }}>
          <TextInput
            placeholder="Email"
            placeholderTextColor={theme.textMuted}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            style={{ color: theme.text, fontSize: 16, fontFamily: 'Inter_400Regular' }}
          />
        </View>
        <View style={{ padding: 16, borderRadius: 20, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border }}>
          <TextInput
            placeholder="Password"
            placeholderTextColor={theme.textMuted}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            style={{ color: theme.text, fontSize: 16, fontFamily: 'Inter_400Regular' }}
          />
        </View>
      </View>

      {loginError && (
        <Text style={{ color: '#EF4444', fontFamily: 'Inter_500Medium', fontSize: 13 }}>
          {loginError.message || 'Login failed'}
        </Text>
      )}

      <Pressable onPress={handleLogin} disabled={isLoggingIn}>
        <LinearGradient colors={campusGradient} style={{ borderRadius: 20, paddingVertical: 16, alignItems: 'center', opacity: isLoggingIn ? 0.6 : 1 }}>
          {isLoggingIn ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={{ color: '#fff', fontFamily: 'Montserrat_700Bold' }}>Login</Text>
          )}
        </LinearGradient>
      </Pressable>

      <Pressable onPress={() => router.push('/(auth)/signup')} style={{ alignSelf: 'center', paddingVertical: 12 }}>
        <Text style={{ color: theme.accent, fontFamily: 'Inter_600SemiBold' }}>Create a CampusHub account</Text>
      </Pressable>
    </View>
  );
}


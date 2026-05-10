import { router } from 'expo-router';
import { Pressable, Text, TextInput, View, ActivityIndicator, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { useAuth } from '@/hooks/useAuth';
import { campusGradient, getTheme } from '@/theme/tokens';

export default function SignupScreen() {
  const theme = getTheme(useAppStore((state) => state.theme));
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [universityId, setUniversityId] = useState('');
  const { signup, isSigningUp, signupError } = useAuth();

  const handleSignup = async () => {
    if (!fullName || !email || !password || !username || !universityId) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    signup(
      { email, password, username, fullName, universityId },
      {
        onSuccess: () => {
          router.replace('/(tabs)/explore');
        },
        onError: (error: any) => {
          Alert.alert('Signup failed', error?.message || 'Failed to create account');
        },
      }
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.background, padding: 24, justifyContent: 'center', gap: 18 }}>
      <View>
        <Text style={{ color: theme.text, fontSize: 32, fontFamily: 'Montserrat_700Bold' }}>Create account</Text>
        <Text style={{ color: theme.textMuted, marginTop: 10, fontFamily: 'Inter_400Regular' }}>
          Build your student profile and trust score.
        </Text>
      </View>

      <View style={{ gap: 12 }}>
        <FormInput
          theme={theme}
          placeholder="Full name"
          value={fullName}
          onChangeText={setFullName}
        />
        <FormInput
          theme={theme}
          placeholder="Username"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
        />
        <FormInput
          theme={theme}
          placeholder="Email address"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <FormInput
          theme={theme}
          placeholder="University code"
          value={universityId}
          onChangeText={setUniversityId}
          autoCapitalize="none"
        />
        <FormInput
          theme={theme}
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
      </View>

      {signupError && (
        <Text style={{ color: '#EF4444', fontFamily: 'Inter_500Medium', fontSize: 13 }}>
          {signupError.message || 'Signup failed'}
        </Text>
      )}

      <Pressable onPress={handleSignup} disabled={isSigningUp}>
        <LinearGradient colors={campusGradient} style={{ borderRadius: 20, paddingVertical: 16, alignItems: 'center', opacity: isSigningUp ? 0.6 : 1 }}>
          {isSigningUp ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={{ color: '#fff', fontFamily: 'Montserrat_700Bold' }}>Create account</Text>
          )}
        </LinearGradient>
      </Pressable>

      <Pressable onPress={() => router.push('/(auth)/login')} style={{ alignSelf: 'center', paddingVertical: 12 }}>
        <Text style={{ color: theme.accent, fontFamily: 'Inter_600SemiBold' }}>Already have an account? Login</Text>
      </Pressable>
    </View>
  );
}

function FormInput({
  theme,
  secureTextEntry,
  placeholder,
  value,
  onChangeText,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
}: {
  theme: ReturnType<typeof getTheme>;
  secureTextEntry?: boolean;
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  keyboardType?: any;
  autoCapitalize?: any;
}) {
  return (
    <View style={{ padding: 16, borderRadius: 20, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border }}>
      <TextInput
        placeholder={placeholder}
        placeholderTextColor={theme.textMuted}
        secureTextEntry={secureTextEntry}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        style={{ color: theme.text, fontSize: 16, fontFamily: 'Inter_400Regular' }}
      />
    </View>
  );
}

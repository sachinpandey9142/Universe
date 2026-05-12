import { router } from 'expo-router';
import {
  Pressable, Text, TextInput, View,
  ActivityIndicator, Alert, ScrollView, KeyboardAvoidingView, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '@/store/useAppStore';
import { useAuth } from '@/hooks/useAuth';
import { campusGradient, getTheme } from '@/theme/tokens';
import { UniversityPicker } from '@/components/UniversityPicker';
import type { UniversitySuggestion } from '@/hooks/useUniversitySearch';

export default function SignupScreen() {
  const theme = getTheme(useAppStore((state) => state.theme));
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedUniversity, setSelectedUniversity] = useState<UniversitySuggestion | null>(null);
  const { signup, isSigningUp, signupError } = useAuth();

  const handleSignup = async () => {
    if (!fullName.trim()) return Alert.alert('Missing Info', 'Please enter your full name.');
    if (!username.trim()) return Alert.alert('Missing Info', 'Please choose a username.');
    if (!email.trim()) return Alert.alert('Missing Info', 'Please enter your email.');
    if (!password || password.length < 8) return Alert.alert('Weak Password', 'Password must be at least 8 characters.');
    if (!selectedUniversity) return Alert.alert('Select University', 'Please search and select your university.');

    signup(
      {
        email: email.trim().toLowerCase(),
        password,
        username: username.trim().toLowerCase(),
        fullName: fullName.trim(),
        // New geolocation-based fields
        universityId: String(selectedUniversity.nominatimPlaceId),
        universityName: selectedUniversity.name,
        universityShortName: selectedUniversity.shortName,
        universityAddress: selectedUniversity.address,
        universityCity: selectedUniversity.city,
        universityState: selectedUniversity.state,
        universityCountry: selectedUniversity.country,
        universityLatitude: Number(selectedUniversity.latitude),
        universityLongitude: Number(selectedUniversity.longitude),
        nominatimPlaceId: selectedUniversity.nominatimPlaceId,
      },
      {
        onSuccess: () => router.replace('/(tabs)/explore'),
        onError: (error: any) => {
          const msg = error?.response?.data?.error ?? error?.message ?? 'Failed to create account';
          Alert.alert('Signup Failed', msg);
        },
      }
    );
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: theme.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={{ padding: 24, paddingTop: 60, paddingBottom: 60, gap: 18 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={{ gap: 6 }}>
          <Text style={{ color: theme.text, fontSize: 32, fontFamily: 'Montserrat_700Bold' }}>Create account</Text>
          <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', fontSize: 15 }}>
            Join your campus community and build your trust score.
          </Text>
        </View>

        {/* Form Fields */}
        <View style={{ gap: 12 }}>
          <FormInput theme={theme} label="Full Name" placeholder="e.g. Sachin Pandey" value={fullName} onChangeText={setFullName} autoCapitalize="words" icon="person-outline" />
          <FormInput theme={theme} label="Username" placeholder="e.g. sachin_lpu" value={username} onChangeText={(t) => setUsername(t.toLowerCase())} autoCapitalize="none" icon="at-outline" />
          <FormInput theme={theme} label="Email" placeholder="student@university.edu" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" icon="mail-outline" />

          {/* University Picker — replaces old "University Code" field */}
          <View style={{ gap: 6 }}>
            <Text style={{ color: theme.textMuted, fontFamily: 'Inter_500Medium', fontSize: 13, marginLeft: 4 }}>
              University
            </Text>
            <UniversityPicker
              onSelect={(uni) => setSelectedUniversity(uni)}
              placeholder="Search your university..."
            />
            {selectedUniversity && (() => {
              const lat = Number(selectedUniversity.latitude ?? NaN);
              const lng = Number(selectedUniversity.longitude ?? NaN);
              const coordsValid = Number.isFinite(lat) && Number.isFinite(lng);

              return (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 14, backgroundColor: theme.success + '18' }}>
                  <Ionicons name="location" size={14} color={theme.success} />
                  <Text style={{ color: theme.success, fontFamily: 'Inter_500Medium', fontSize: 12, flex: 1 }}>
                    {[selectedUniversity.city, selectedUniversity.state].filter(Boolean).join(', ')}
                    {coordsValid ? (
                      <> {'  ·  '} {lat.toFixed(4)}°N, {lng.toFixed(4)}°E </>
                    ) : (
                      <> {'  ·  '} Coordinates unavailable </>
                    )}
                  </Text>
                </View>
              );
            })()}
          </View>

          {/* Password */}
          <View style={{ gap: 6 }}>
            <Text style={{ color: theme.textMuted, fontFamily: 'Inter_500Medium', fontSize: 13, marginLeft: 4 }}>Password</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 20, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, gap: 10 }}>
              <Ionicons name="lock-closed-outline" size={18} color={theme.textMuted} />
              <TextInput
                placeholder="Min. 8 characters"
                placeholderTextColor={theme.textMuted}
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
                style={{ flex: 1, color: theme.text, fontSize: 15, fontFamily: 'Inter_400Regular' }}
              />
              <Pressable onPress={() => setShowPassword(!showPassword)}>
                <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={18} color={theme.textMuted} />
              </Pressable>
            </View>
          </View>
        </View>

        {/* Error */}
        {signupError && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 14, backgroundColor: '#EF4444' + '18' }}>
            <Ionicons name="alert-circle-outline" size={16} color="#EF4444" />
            <Text style={{ color: '#EF4444', fontFamily: 'Inter_500Medium', fontSize: 13, flex: 1 }}>
              {(signupError as any)?.response?.data?.error ?? signupError.message ?? 'Signup failed'}
            </Text>
          </View>
        )}

        {/* Submit Button */}
        <Pressable onPress={handleSignup} disabled={isSigningUp}>
          <LinearGradient colors={campusGradient} style={{ borderRadius: 20, paddingVertical: 17, alignItems: 'center', opacity: isSigningUp ? 0.6 : 1 }}>
            {isSigningUp ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={{ color: '#fff', fontFamily: 'Montserrat_700Bold', fontSize: 16 }}>Create Account</Text>
            )}
          </LinearGradient>
        </Pressable>

        <Pressable onPress={() => router.push('/(auth)/login')} style={{ alignSelf: 'center', paddingVertical: 8 }}>
          <Text style={{ color: theme.accent, fontFamily: 'Inter_600SemiBold', fontSize: 14 }}>
            Already have an account? Log in
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function FormInput({
  theme, label, placeholder, value, onChangeText,
  keyboardType = 'default', autoCapitalize = 'sentences', icon,
}: {
  theme: ReturnType<typeof getTheme>;
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  keyboardType?: any;
  autoCapitalize?: any;
  icon: keyof typeof Ionicons.glyphMap;
}) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ color: theme.textMuted, fontFamily: 'Inter_500Medium', fontSize: 13, marginLeft: 4 }}>{label}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 20, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, gap: 10 }}>
        <Ionicons name={icon} size={18} color={theme.textMuted} />
        <TextInput
          placeholder={placeholder}
          placeholderTextColor={theme.textMuted}
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          style={{ flex: 1, color: theme.text, fontSize: 15, fontFamily: 'Inter_400Regular' }}
        />
      </View>
    </View>
  );
}

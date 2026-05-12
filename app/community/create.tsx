import { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { Stack, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useAppStore } from '@/store/useAppStore';
import { getTheme, campusGradient } from '@/theme/tokens';
import { useCreateCommunity } from '@/hooks/useCommunities';
import { useProfile } from '@/hooks/useProfile';
import { LinearGradient } from 'expo-linear-gradient';

const privacyOptions = [
  { key: 'public', label: 'Public' },
  { key: 'private', label: 'Private' },
  { key: 'invite-only', label: 'Invite only' },
] as const;

const categories = ['club', 'hostel', 'study', 'sports', 'music', 'startup', 'gaming', 'events', 'memes', 'general'] as const;

export default function CreateCommunityScreen() {
  const theme = getTheme(useAppStore((state) => state.theme));
  const user = useAppStore((state) => state.user);
  const { data: profile } = useProfile();
  const { mutateAsync: createCommunity, isPending } = useCreateCommunity();
  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<(typeof categories)[number]>('club');
  const [privacyType, setPrivacyType] = useState<(typeof privacyOptions)[number]['key']>('public');
  const [tags, setTags] = useState('');
  const [rules, setRules] = useState('Be respectful\nNo spam\nStay on topic');
  const [avatar, setAvatar] = useState('');
  const [banner, setBanner] = useState('');
  const [joinApprovalRequired, setJoinApprovalRequired] = useState(false);
  const [xpRequired, setXpRequired] = useState('10000');
  const [geoX, setGeoX] = useState('');
  const [geoY, setGeoY] = useState('');

  const xp = Number(user?.xp ?? profile?.xp ?? 0);
  const level = String(user?.level ?? profile?.level ?? 'Freshman');
  const role = String(user?.role ?? 'student');
  const isEligible = xp >= 10000 || ['Campus Guide', 'City Master'].includes(level) || ['moderator', 'admin'].includes(role);
  const lockCopy = useMemo(() => {
    if (isEligible) return 'You can create communities.';
    return `Community creation unlocks at 10000 XP or Campus Guide / Trusted Reviewer access. You currently have ${xp} XP.`;
  }, [isEligible, xp]);

  const handleSubmit = async () => {
    if (!isEligible) {
      Alert.alert('Locked', 'You need to reach the community creation requirement first.');
      return;
    }

    if (name.trim().length < 3 || description.trim().length < 10) {
      Alert.alert('Missing details', 'Add a longer community name and description.');
      return;
    }

    try {
      const geoCampusRelation = geoX.trim() && geoY.trim()
        ? { type: 'Point' as const, coordinates: [Number(geoX), Number(geoY)] as [number, number] }
        : undefined;

      const response = await createCommunity({
        name: name.trim(),
        description: description.trim(),
        category,
        privacyType,
        tags: tags.split(',').map((item) => item.trim()).filter(Boolean),
        rules: rules.split('\n').map((item) => item.trim()).filter(Boolean),
        avatar: avatar.trim() || undefined,
        banner: banner.trim() || undefined,
        xpRequired: Number(xpRequired) || 10000,
        joinApprovalRequired,
        geoCampusRelation,
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Community created', 'Your campus community is now live.');
      router.replace(`/community/${response.community.slug}`);
    } catch (error: any) {
      Alert.alert('Creation failed', error?.response?.data?.message ?? 'Please check the details and retry.');
    }
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 120, backgroundColor: theme.background, gap: 16 }}>
      <Stack.Screen options={{ title: 'Create Community', headerShadowVisible: false, headerStyle: { backgroundColor: theme.background }, headerTintColor: theme.text }} />

      <View style={{ padding: 16, borderRadius: 24, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.surface, gap: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View>
            <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 24 }}>Create a community</Text>
            <Text style={{ color: theme.textMuted, marginTop: 4, fontFamily: 'Inter_400Regular' }}>{lockCopy}</Text>
          </View>
          <View style={{ width: 56, height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.accentSoft }}>
            <Ionicons name={isEligible ? 'people' : 'lock-closed'} size={24} color={theme.accent} />
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: 8 }}>
          <View style={{ flex: 1, height: 4, borderRadius: 999, backgroundColor: step >= 1 ? theme.accent : theme.border }} />
          <View style={{ flex: 1, height: 4, borderRadius: 999, backgroundColor: step >= 2 ? theme.accent : theme.border }} />
        </View>
      </View>

      {step === 1 ? (
        <View style={{ gap: 14 }}>
          <Field label="Community name" value={name} onChangeText={setName} placeholder="LPU Coders" theme={theme} />
          <Field label="Description" value={description} onChangeText={setDescription} placeholder="A space for builders, placements, and project collaborations." theme={theme} multiline />
          <Field label="Tags" value={tags} onChangeText={setTags} placeholder="coding, hackathons, react native" theme={theme} />

          <Text style={{ color: theme.textMuted, fontFamily: 'Inter_500Medium' }}>Category</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {categories.map((item) => (
              <Pressable key={item} onPress={() => setCategory(item)} style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: category === item ? theme.accent : theme.border, backgroundColor: category === item ? theme.accentSoft : theme.surface }}>
                <Text style={{ color: category === item ? theme.accent : theme.text, fontFamily: 'Inter_500Medium' }}>{item}</Text>
              </Pressable>
            ))}
          </View>

          <Pressable onPress={() => setStep(2)} style={{ height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.accent }}>
            <Text style={{ color: '#fff', fontFamily: 'Inter_600SemiBold' }}>Continue</Text>
          </Pressable>
        </View>
      ) : (
        <View style={{ gap: 14 }}>
          <Field label="Avatar URL" value={avatar} onChangeText={setAvatar} placeholder="https://..." theme={theme} />
          <Field label="Banner URL" value={banner} onChangeText={setBanner} placeholder="https://..." theme={theme} />
          <Field label="Minimum XP" value={xpRequired} onChangeText={setXpRequired} placeholder="10000" theme={theme} keyboardType="numeric" />

          <Text style={{ color: theme.textMuted, fontFamily: 'Inter_500Medium' }}>Privacy</Text>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            {privacyOptions.map((option) => (
              <Pressable key={option.key} onPress={() => setPrivacyType(option.key)} style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: privacyType === option.key ? theme.accent : theme.border, backgroundColor: privacyType === option.key ? theme.accentSoft : theme.surface }}>
                <Text style={{ color: privacyType === option.key ? theme.accent : theme.text, fontFamily: 'Inter_500Medium' }}>{option.label}</Text>
              </Pressable>
            ))}
          </View>

          <View style={{ padding: 14, borderRadius: 18, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, gap: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: theme.text, fontFamily: 'Montserrat_600SemiBold', fontSize: 15 }}>Require approval for joins</Text>
                <Text style={{ color: theme.textMuted, marginTop: 4, fontFamily: 'Inter_400Regular', lineHeight: 18 }}>Private communities can review join requests before new members enter.</Text>
              </View>
              <Switch value={joinApprovalRequired} onValueChange={setJoinApprovalRequired} trackColor={{ false: theme.border, true: theme.accentSoft }} thumbColor={theme.name === 'dark' ? '#fff' : '#f8fafc'} />
            </View>
          </View>

          <Field label="Campus location longitude" value={geoX} onChangeText={setGeoX} placeholder="75.70" theme={theme} keyboardType="numeric" />
          <Field label="Campus location latitude" value={geoY} onChangeText={setGeoY} placeholder="31.25" theme={theme} keyboardType="numeric" />

          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Pressable onPress={() => setStep(1)} style={{ flex: 1, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: theme.border }}>
              <Text style={{ color: theme.text, fontFamily: 'Inter_600SemiBold' }}>Back</Text>
            </Pressable>
            <Pressable onPress={handleSubmit} disabled={isPending} style={{ flex: 2, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' }}>
              <LinearGradient colors={campusGradient} style={{ flex: 1, width: '100%', borderRadius: 16, alignItems: 'center', justifyContent: 'center', opacity: isPending ? 0.7 : 1 }}>
                {isPending ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontFamily: 'Inter_600SemiBold' }}>Create Community</Text>}
              </LinearGradient>
            </Pressable>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  theme,
  multiline,
  keyboardType = 'default',
}: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  theme: ReturnType<typeof getTheme>;
  multiline?: boolean;
  keyboardType?: 'default' | 'numeric';
}) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ color: theme.textMuted, fontFamily: 'Inter_500Medium' }}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.textMuted}
        keyboardType={keyboardType}
        multiline={multiline}
        style={{
          minHeight: multiline ? 100 : 44,
          borderRadius: 14,
          borderWidth: 1,
          borderColor: theme.border,
          backgroundColor: theme.surface,
          color: theme.text,
          paddingHorizontal: 12,
          paddingVertical: 10,
          textAlignVertical: multiline ? 'top' : 'center',
          fontFamily: 'Inter_400Regular',
        }}
      />
    </View>
  );
}

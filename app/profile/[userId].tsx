import { useMemo } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';
import { api } from '@/utils/api';
import { GlassCard } from '@/components/GlassCard';
import { BadgeChip } from '@/components/BadgeChip';
import { useCreatorAnalytics, useFollowCreator } from '@/hooks/useReels';

export default function PublicProfileScreen() {
  const theme = getTheme(useAppStore((state) => state.theme));
  const params = useLocalSearchParams<{ userId: string }>();
  const { mutate: followCreator } = useFollowCreator();
  const { data: analytics } = useCreatorAnalytics(params.userId);

  const { data, isLoading } = useQuery({
    queryKey: ['publicProfile', params.userId],
    queryFn: async () => {
      const response = await api.get(`/profile/${params.userId}`);
      return response.data;
    },
    enabled: !!params.userId,
  });

  const identityLine = useMemo(() => {
    const pieces = [data?.username, data?.level, data?.university];
    return pieces.filter(Boolean).join(' • ');
  }, [data]);

  if (isLoading || !data) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.background }}>
        <ActivityIndicator color={theme.accent} />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 120, backgroundColor: theme.background, gap: 16 }}>
      <Stack.Screen options={{ title: data.username, headerShadowVisible: false, headerStyle: { backgroundColor: theme.background }, headerTintColor: theme.text }} />

      <GlassCard style={{ padding: 18, gap: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View style={{ width: 72, height: 72, borderRadius: 24, backgroundColor: theme.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: theme.accent, fontFamily: 'Montserrat_700Bold', fontSize: 26 }}>{data.username?.[0]?.toUpperCase() ?? 'U'}</Text>
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 24 }}>{data.username}</Text>
            <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular' }}>{identityLine}</Text>
            <Text style={{ color: theme.textMuted, fontFamily: 'Inter_500Medium' }}>Reputation {data.credibility ?? 0}</Text>
          </View>
        </View>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {(data.badges ?? []).slice(0, 4).map((badge: string) => (
            <BadgeChip key={badge} label={badge} />
          ))}
          {data.badges?.length === 0 ? <BadgeChip label="Campus identity" /> : null}
        </View>

        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Pressable onPress={() => followCreator(params.userId)} style={{ flex: 1, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.accent }}>
            <Text style={{ color: '#fff', fontFamily: 'Inter_600SemiBold' }}>Follow</Text>
          </Pressable>
          <Pressable onPress={() => {}} style={{ flex: 1, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: theme.border }}>
            <Text style={{ color: theme.text, fontFamily: 'Inter_600SemiBold' }}>Message</Text>
          </Pressable>
        </View>
      </GlassCard>

      {analytics ? (
        <GlassCard style={{ padding: 16, gap: 12 }}>
          <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 18 }}>Creator metrics</Text>
          <Metric label="Social influence" value={String(analytics.socialInfluenceScore)} theme={theme} />
          <Metric label="Reels" value={String(analytics.reels)} theme={theme} />
          <Metric label="Views" value={String(analytics.metrics?.views ?? 0)} theme={theme} />
          <Metric label="Followers" value={String(analytics.metrics?.followers ?? 0)} theme={theme} />
        </GlassCard>
      ) : null}

      <GlassCard style={{ padding: 16, gap: 10 }}>
        <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 18 }}>Campus identity</Text>
        <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', lineHeight: 20 }}>
          {data.username} is visible across uniVerse with verified campus identity, creator metrics, and reputation-based trust signals.
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <BadgeChip label={data.university || 'Campus verified'} />
          <BadgeChip label={`XP ${data.xp ?? 0}`} />
          <BadgeChip label={`Level ${data.level ?? 1}`} />
        </View>
      </GlassCard>
    </ScrollView>
  );
}

function Metric({ label, value, theme }: { label: string; value: string; theme: ReturnType<typeof getTheme> }) {
  return (
    <View style={{ paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: theme.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <Text style={{ color: theme.textMuted, fontFamily: 'Inter_500Medium' }}>{label}</Text>
      <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold' }}>{value}</Text>
    </View>
  );
}

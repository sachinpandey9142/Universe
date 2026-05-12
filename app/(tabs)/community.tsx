import { ScrollView, Text, View, ActivityIndicator, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';
import { SectionHeader } from '@/components/SectionHeader';
import { BadgeChip } from '@/components/BadgeChip';
import { GlassCard } from '@/components/GlassCard';
import { useCommunityDiscovery, useCommunities } from '@/hooks/useCommunities';

export default function CommunityScreen() {
  const theme = getTheme(useAppStore((state) => state.theme));
  const { data: communitiesData, isLoading } = useCommunities();
  const { data: discovery, isLoading: isDiscoveryLoading } = useCommunityDiscovery();

  const communities = communitiesData?.pages.flatMap((page) => page.communities) ?? [];
  const recommended = discovery?.recommended ?? [];
  const trending = discovery?.trending ?? [];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 120, backgroundColor: theme.background, gap: 18 }}>
        <View style={{ gap: 14 }}>
        <View>
          <Text style={{ color: theme.text, fontSize: 34, fontFamily: 'Montserrat_700Bold' }}>Community</Text>
          <Text style={{ color: theme.textMuted, marginTop: 8, fontFamily: 'Inter_400Regular' }}>
            Campus groups, channel chat, announcements, and university-wide discovery.
          </Text>
        </View>
        <Pressable onPress={() => router.push('/community/create')} style={{ height: 50, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.accent }}>
          <Text style={{ color: '#fff', fontFamily: 'Inter_600SemiBold' }}>Create a community</Text>
        </Pressable>
      </View>

      <SectionHeader title="Recommended" subtitle="Communities matched to your campus activity." />
      {isDiscoveryLoading ? (
        <View style={{ paddingVertical: 40, alignItems: 'center' }}>
          <ActivityIndicator color={theme.accent} size="large" />
        </View>
      ) : recommended.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
          {recommended.map((community) => (
            <Pressable key={community.id} onPress={() => router.push(`/community/${community.slug ?? community.id}`)}>
              <GlassCard style={{ width: 260, minHeight: 160 }}>
                <View style={{ padding: 16, gap: 10 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 18 }}>
                      {community.name}
                    </Text>
                    <Ionicons name="people" size={18} color={theme.accent} />
                  </View>
                  <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', lineHeight: 20 }}>
                    {community.description || 'A community for campus discussions'}
                  </Text>
                  <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
                    <BadgeChip label={`${community.memberCount} members`} />
                  </View>
                </View>
              </GlassCard>
            </Pressable>
          ))}
        </ScrollView>
      ) : (
        <View style={{ paddingVertical: 20, alignItems: 'center' }}>
          <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular' }}>No communities yet</Text>
        </View>
      )}

      <SectionHeader title="Trending" subtitle="Campus spaces with the most activity right now." />
      <View style={{ gap: 12 }}>
        {(trending.length > 0 ? trending : communities.slice(0, 4)).map((community) => (
          <ThreadCard
            key={community.id}
            title={community.name}
            meta={`${community.memberCount} members · ${community.activityScore ?? 0} activity`}
            icon="people-outline"
            theme={theme}
            onPress={() => router.push(`/community/${community.slug ?? community.id}`)}
          />
        ))}
      </View>

      <SectionHeader title="All communities" subtitle="Browse the wider campus network." />
      <View style={{ gap: 12 }}>
        {isLoading ? (
          <ActivityIndicator color={theme.accent} />
        ) : (
          communities.map((community) => (
            <Pressable key={community.id} onPress={() => router.push(`/community/${community.slug ?? community.id}`)}>
              <GlassCard style={{ padding: 16, gap: 8 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 16 }}>{community.name}</Text>
                  <Ionicons name="chevron-forward" color={theme.textMuted} size={16} />
                </View>
                <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', lineHeight: 20 }}>
                  {community.description || 'Join the conversation and move into the right channel.'}
                </Text>
              </GlassCard>
            </Pressable>
          ))
        )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function ThreadCard({
  title,
  meta,
  icon,
  theme,
  onPress,
}: {
  title: string;
  meta: string;
  icon: keyof typeof Ionicons.glyphMap;
  theme: ReturnType<typeof getTheme>;
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        padding: 16,
        borderRadius: 22,
        backgroundColor: theme.surface,
        borderWidth: 1,
        borderColor: theme.border,
        flexDirection: 'row',
        gap: 12,
      }}
    >
      <View style={{ width: 42, height: 42, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.accentSoft }}>
        <Ionicons name={icon} size={20} color={theme.accent} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: theme.text, fontFamily: 'Montserrat_600SemiBold', fontSize: 15, lineHeight: 20 }}>
          {title}
        </Text>
        <Text style={{ color: theme.textMuted, marginTop: 6, fontFamily: 'Inter_400Regular', fontSize: 12 }}>
          {meta}
        </Text>
      </View>
    </Pressable>
  );
}


import { useEffect } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';
import { BadgeChip } from '@/components/BadgeChip';
import { GlassCard } from '@/components/GlassCard';
import { MapPreview } from '@/components/MapPreview';
import { SectionHeader } from '@/components/SectionHeader';
import { TrendingCard } from '@/components/TrendingCard';
import { usePulseDashboard, useTrackPulseEvent } from '@/hooks/usePulse';
import { usePersonalizedCampusFeed } from '@/hooks/usePersonalization';
import { useTrendingCreators } from '@/hooks/useReels';

export default function PulseScreen() {
  const theme = getTheme(useAppStore((state) => state.theme));
  const selectedUniversity = useAppStore((state) => state.selectedUniversityFull || state.selectedUniversity);
  const { data: pulseData, isLoading } = usePulseDashboard();
  const { data: personalized } = usePersonalizedCampusFeed();
  const { data: creators } = useTrendingCreators();
  const { mutate: trackPulse } = useTrackPulseEvent();

  const pulse = pulseData?.data;

  useEffect(() => {
    trackPulse({ eventType: 'open_app', entityType: 'pulse' });
  }, [trackPulse]);

  if (isLoading || !pulse) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.background, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={theme.accent} />
      </View>
    );
  }

  const liveStats = pulse.liveStats ?? {};
  const trendingReels = pulse.trendingReels ?? [];
  const trendingPosts = pulse.trendingPosts ?? [];
  const activeCommunities = pulse.activeCommunities ?? [];
  const hotEvents = pulse.hotEvents ?? [];
  const foodPlaces = pulse.viralFoodPlaces ?? [];
  const hostels = pulse.activeHostels ?? [];
  const creatorLeaderboard = creators?.creators ?? pulse.creators ?? [];

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120, paddingTop: 20, backgroundColor: theme.background, gap: 18 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <View style={{ flex: 1, paddingRight: 16 }}>
            <Text style={{ color: theme.textMuted, fontFamily: 'Montserrat_600SemiBold', fontSize: 12, letterSpacing: 1.4, textTransform: 'uppercase' }}>
              Campus Pulse
            </Text>
            <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 30, marginTop: 4 }}>
              {selectedUniversity || 'Campus'} is alive right now
            </Text>
            <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', marginTop: 8, lineHeight: 20 }}>
              Your daily snapshot of what students are watching, posting, joining, and sharing.
            </Text>
          </View>
          <Pressable onPress={() => router.push('/reels')} style={{ width: 52, height: 52, borderRadius: 18, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="play-circle-outline" size={24} color={theme.accent} />
          </Pressable>
        </View>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          <PulseStat label="Active now" value={`${liveStats.activeStudents ?? 0}`} theme={theme} icon="flash" />
          <PulseStat label="Near you" value={`${liveStats.nearbyStudentCount ?? 0}`} theme={theme} icon="location" />
          <PulseStat label="Creators" value={`${creatorLeaderboard.length}`} theme={theme} icon="people" />
          <PulseStat label="Late-night" value={String(pulse.timeOfDay === 'night')} theme={theme} icon="moon" />
        </View>

        <GlassCard style={{ padding: 16, gap: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View>
              <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 18 }}>Live campus insight</Text>
              <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', marginTop: 4 }}>Behavior-powered pulse signals</Text>
            </View>
            <View style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, backgroundColor: theme.accentSoft }}>
              <Text style={{ color: theme.accent, fontFamily: 'Inter_600SemiBold', fontSize: 12 }}>{pulse.timeOfDay}</Text>
            </View>
          </View>
          <View style={{ gap: 8 }}>
            {buildInsights(liveStats, activeCommunities, hotEvents, foodPlaces).map((insight) => (
              <View key={insight} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View style={{ width: 8, height: 8, borderRadius: 999, backgroundColor: theme.accent }} />
                <Text style={{ color: theme.text, fontFamily: 'Inter_500Medium', lineHeight: 20 }}>{insight}</Text>
              </View>
            ))}
          </View>
        </GlassCard>

        <View style={{ flexDirection: 'row', gap: 10 }}>
          <QuickAction title="Reels" icon="videocam" onPress={() => router.push('/reels')} theme={theme} />
          <QuickAction title="Communities" icon="people" onPress={() => router.push('/community')} theme={theme} />
          <QuickAction title="Search" icon="search" onPress={() => router.push('/search')} theme={theme} />
        </View>

        <SectionHeader title="Trending reels" subtitle="The clips students are finishing and resharing." action="Open" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}>
          {trendingReels.slice(0, 6).map((reel: any) => (
            <PulseReelCard key={reel.id} reel={reel} theme={theme} onPress={() => router.push('/reels')} />
          ))}
        </ScrollView>

        <SectionHeader title="Trending posts" subtitle="Campus conversations that are heating up right now." action="Open" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}>
          {trendingPosts.slice(0, 6).map((post: any) => (
            <PulsePostCard key={post.id} post={post} theme={theme} onPress={() => router.push('/explore')} />
          ))}
        </ScrollView>

        <SectionHeader title="Personalized for you" subtitle="AI-shaped by your campus behavior." action="See more" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}>
          {(personalized?.data?.reels ?? trendingReels).slice(0, 6).map((reel: any) => (
            <PulseReelCard key={reel.id} reel={reel} theme={theme} onPress={() => router.push('/reels')} />
          ))}
        </ScrollView>

        <SectionHeader title="Hot communities" subtitle="Active groups that are driving daily conversations." action="Open" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}>
          {activeCommunities.slice(0, 6).map((community: any) => (
            <Pressable key={community.id} onPress={() => router.push(`/community/${community.slug ?? community.id}`)}>
              <GlassCard style={{ width: 220, padding: 16, gap: 8 }}>
                <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 16 }} numberOfLines={1}>{community.name}</Text>
                <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', lineHeight: 18 }} numberOfLines={2}>{community.description}</Text>
                <BadgeChip label={`${community.memberCount ?? 0} members`} />
              </GlassCard>
            </Pressable>
          ))}
        </ScrollView>

        <SectionHeader title="Hot events" subtitle="Events students are actually talking about." action="Create" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}>
          {hotEvents.slice(0, 6).map((event: any) => (
            <Pressable key={event.id} onPress={() => router.push(`/events/${event.id}`)}>
              <GlassCard style={{ width: 240, padding: 16, gap: 8 }}>
                <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 16 }} numberOfLines={1}>{event.title}</Text>
                <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular' }}>{new Date(event.startDate).toLocaleDateString()}</Text>
                <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular' }} numberOfLines={2}>{event.locationName}</Text>
              </GlassCard>
            </Pressable>
          ))}
        </ScrollView>

        <SectionHeader title="Nearby hotspots" subtitle="Food, hostels, and live movement around campus." />
        <View style={{ paddingHorizontal: 20, gap: 12 }}>
          <MapPreview />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Pressable onPress={() => router.push('/explore')} style={{ flex: 1, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: theme.border }}>
              <Text style={{ color: theme.text, fontFamily: 'Inter_600SemiBold' }}>Open map feed</Text>
            </Pressable>
            <Pressable onPress={() => Haptics.selectionAsync()} style={{ flex: 1, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.accent }}>
              <Text style={{ color: '#fff', fontFamily: 'Inter_600SemiBold' }}>Refresh pulse</Text>
            </Pressable>
          </View>
        </View>

        <SectionHeader title="Top creators" subtitle="Campus influence and viral momentum." />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}>
          {creatorLeaderboard.slice(0, 6).map((creator: any, index: number) => (
            <Pressable key={creator.id ?? creator.creator?.id ?? index} onPress={() => router.push(`/profile/${creator.id ?? creator.creator?.id}`)}>
              <GlassCard style={{ width: 180, padding: 14, gap: 8 }}>
                <View style={{ width: 52, height: 52, borderRadius: 18, backgroundColor: theme.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ color: theme.accent, fontFamily: 'Montserrat_700Bold', fontSize: 18 }}>{index + 1}</Text>
                </View>
                <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 15 }} numberOfLines={1}>{creator.creator?.username ?? creator.username ?? 'Creator'}</Text>
                <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', fontSize: 12 }}>Engagement {Math.round(creator.engagementScore ?? 0)}</Text>
              </GlassCard>
            </Pressable>
          ))}
        </ScrollView>

        <SectionHeader title="Viral campus places" subtitle="Food spots and hostel picks rising fast." />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}>
          {foodPlaces.slice(0, 4).map((food: any) => (
            <TrendingCard key={food.id} item={{ title: food.title, type: food.category, rating: food.tasteRating, distanceLabel: `${food.crowdedness ?? 0} crowd`, priceLabel: food.lateNight ? 'Open late' : 'Daytime', image: food.media?.[0] }} onPress={() => router.push('/search')} />
          ))}
          {hostels.slice(0, 4).map((hostel: any) => (
            <TrendingCard key={hostel.id} item={{ title: hostel.title, type: 'Hostel', rating: hostel.safetyScore, distanceLabel: `${hostel.distanceFromCampusKm ?? 0} km away`, priceLabel: `Rs ${hostel.rentMonthly}`, image: hostel.media?.[0] }} onPress={() => router.push('/search')} />
          ))}
        </ScrollView>
    </ScrollView>
  );
}

function PulseStat({ label, value, icon, theme }: { label: string; value: string; icon: keyof typeof Ionicons.glyphMap; theme: ReturnType<typeof getTheme> }) {
  return (
    <View style={{ minWidth: '47%', flex: 1, padding: 14, borderRadius: 18, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.surface, gap: 8 }}>
      <View style={{ width: 36, height: 36, borderRadius: 14, backgroundColor: theme.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={18} color={theme.accent} />
      </View>
      <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 22 }}>{value}</Text>
      <Text style={{ color: theme.textMuted, fontFamily: 'Inter_500Medium', fontSize: 12 }}>{label}</Text>
    </View>
  );
}

function QuickAction({ title, icon, onPress, theme }: { title: string; icon: keyof typeof Ionicons.glyphMap; onPress: () => void; theme: ReturnType<typeof getTheme> }) {
  return (
    <Pressable onPress={onPress} style={{ flex: 1, borderRadius: 18, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.surface, alignItems: 'center', justifyContent: 'center', paddingVertical: 16, gap: 8 }}>
      <Ionicons name={icon} size={20} color={theme.accent} />
      <Text style={{ color: theme.text, fontFamily: 'Inter_600SemiBold', fontSize: 13 }}>{title}</Text>
    </Pressable>
  );
}

function PulseReelCard({ reel, theme, onPress }: { reel: any; theme: ReturnType<typeof getTheme>; onPress: () => void }) {
  return (
    <Pressable onPress={onPress}>
      <GlassCard style={{ width: 180, height: 260, overflow: 'hidden', padding: 0 }}>
        <View style={{ flex: 1, justifyContent: 'space-between', padding: 14, backgroundColor: theme.surface }}>
          <View style={{ alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, backgroundColor: theme.accentSoft }}>
            <Text style={{ color: theme.accent, fontFamily: 'Inter_600SemiBold', fontSize: 11 }}>#{String(reel.type ?? 'reel')}</Text>
          </View>
          <View style={{ gap: 8 }}>
            <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 16 }} numberOfLines={2}>{reel.caption}</Text>
            <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', fontSize: 12 }} numberOfLines={1}>{reel.creator?.username ?? 'Creator'}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <BadgeChip label={`${reel.likes ?? 0} likes`} />
              <BadgeChip label={`${reel.views ?? 0} views`} />
            </View>
          </View>
        </View>
      </GlassCard>
    </Pressable>
  );
}

function PulsePostCard({ post, theme, onPress }: { post: any; theme: ReturnType<typeof getTheme>; onPress: () => void }) {
  return (
    <Pressable onPress={onPress}>
      <GlassCard style={{ width: 240, padding: 16, gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ width: 42, height: 42, borderRadius: 15, backgroundColor: theme.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="chatbubble-ellipses" size={18} color={theme.accent} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 14 }} numberOfLines={1}>{post.type}</Text>
            <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', fontSize: 12 }} numberOfLines={1}>{post.author?.username ?? 'Student'}</Text>
          </View>
        </View>
        <Text style={{ color: theme.text, fontFamily: 'Inter_400Regular', lineHeight: 20 }} numberOfLines={4}>{post.caption}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <BadgeChip label={`${post.hypeCount ?? 0} hype`} />
          <BadgeChip label={`${post.commentCount ?? 0} comments`} />
        </View>
      </GlassCard>
    </Pressable>
  );
}

function buildInsights(liveStats: any, communities: any[], events: any[], foodPlaces: any[]) {
  const insights = [
    `${liveStats.nearbyStudentCount ?? 0} students active near campus right now`,
    communities[0] ? `${communities[0].name} is the hottest community this hour` : 'Communities are warming up across campus',
    events[0] ? `${events[0].title} is trending in event chatter` : 'Event chatter is quiet right now',
    foodPlaces[0] ? `${foodPlaces[0].title} is the most visited cafe today` : 'Food spots are still moving',
  ];
  return insights;
}

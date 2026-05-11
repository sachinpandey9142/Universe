import { FlatList, Pressable, ScrollView, Text, View, ActivityIndicator, Keyboard } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useState, useEffect } from 'react';
import { categories } from '@/data/mock';
import { useAppStore } from '@/store/useAppStore';
import { getTheme, campusGradient } from '@/theme/tokens';
import { SectionHeader } from '@/components/SectionHeader';
import { TrendingCard } from '@/components/TrendingCard';
import { PostCard } from '@/components/PostCard';
import { InteractiveMap } from '@/components/InteractiveMap';
import { useExploreFeed, useTrendingHostels, useTrendingFoodPlaces } from '@/hooks/useExploreFeed';
import { useRecommendations } from '@/hooks/useRecommendations';
import { useSocket } from '@/hooks/useSocket';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { StoryCarousel } from '@/components/stories/StoryCarousel';

export default function ExploreScreen() {
  const theme = getTheme(useAppStore((state) => state.theme));
  const { selectedUniversityFull, selectedUniversity, campusLatitude, campusLongitude } = useAppStore();

  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  
  const { isConnected, socket } = useSocket();

  const {
    data: feedData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading: isFeedLoading,
    refetch: refetchFeed,
    isRefetching,
  } = useExploreFeed({
    latitude: campusLatitude ?? undefined,
    longitude: campusLongitude ?? undefined,
    category: activeCategory ?? undefined,
    universityId: undefined, // Let coords take priority
  });

  const { data: trendingHostelsData } = useTrendingHostels(campusLatitude ?? undefined, campusLongitude ?? undefined);
  const { data: trendingFoodData } = useTrendingFoodPlaces(campusLatitude ?? undefined, campusLongitude ?? undefined);
  const { data: recommendationsData, isLoading: recsLoading } = useRecommendations();

  // Socket logic: Listen for new posts and update locally (Optimistic update approach)
  useEffect(() => {
    if (!socket) return;
    
    const handleNewPost = (newPost: any) => {
      // In a real production app, we would use React Query's setQueryData to inject the post
      // and show a "New post arrived" pill.
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    };

    socket.on('campus:new-post', handleNewPost);
    return () => {
      socket.off('campus:new-post', handleNewPost);
    };
  }, [socket]);

  const apiFeed = feedData?.pages.flatMap((page) => page.posts) ?? [];

  // Generate map pins from the current feed and trending places
  const mapPins = [
    ...apiFeed.filter(p => p.type !== 'General Social Post').map(p => ({
      id: p.id,
      title: p.locationName || p.caption.slice(0, 20),
      latitude: p.latitude || campusLatitude! + (Math.random() - 0.5) * 0.01,
      longitude: p.longitude || campusLongitude! + (Math.random() - 0.5) * 0.01,
      type: p.type as any,
    })),
    ...(trendingHostelsData?.pages[0]?.posts || []).map(h => ({
      id: h.id,
      title: h.title,
      latitude: campusLatitude! + (Math.random() - 0.5) * 0.01,
      longitude: campusLongitude! + (Math.random() - 0.5) * 0.01,
      type: 'Hostel Review' as any,
    }))
  ];

  return (
    <FlatList
      data={apiFeed}
      keyExtractor={(item: any, index) => `${item.id}-${index}`}
      contentContainerStyle={{ padding: 20, paddingTop: 60, paddingBottom: 110, backgroundColor: theme.background }}
      onRefresh={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        refetchFeed();
      }}
      refreshing={isRefetching}
      onEndReached={() => {
        if (hasNextPage && !isFetchingNextPage) fetchNextPage();
      }}
      onEndReachedThreshold={0.5}
      ListHeaderComponent={
        <View style={{ gap: 24, paddingBottom: 16 }}>
          {/* Header */}
          <View style={{ paddingTop: 60, paddingHorizontal: 20, paddingBottom: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', zIndex: 10 }}>
            <View>
              <Text style={{ color: theme.textMuted, fontFamily: 'Montserrat_600SemiBold', fontSize: 13, textTransform: 'uppercase', letterSpacing: 1 }}>
                {selectedUniversity?.city || 'YOUR CAMPUS'}
              </Text>
              <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 24, marginTop: 2 }}>
                {selectedUniversity?.name || 'CampusHub'}
              </Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <Pressable onPress={() => { Haptics.selectionAsync(); router.push('/ai-assistant'); }} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: theme.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: theme.border }}>
                <Ionicons name="sparkles" size={20} color={theme.accent} />
              </Pressable>
              <Pressable onPress={() => { Haptics.selectionAsync(); setIsSearchActive(true); }} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: theme.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: theme.border }}>
                <Ionicons name="search" size={20} color={theme.text} />
              </Pressable>
            </View>
          </View>

          {/* Map Experience */}
          <View style={{ paddingHorizontal: 20 }}>
            <InteractiveMap pins={mapPins} />
            <View style={{ position: 'absolute', bottom: 16, right: 36, left: 36, flexDirection: 'row', gap: 8 }}>
              <LinearGradient colors={campusGradient} style={{ paddingHorizontal: 16, paddingVertical: 10, borderRadius: 999, flexDirection: 'row', alignItems: 'center', gap: 6, shadowColor: '#000', shadowOpacity: 0.2, shadowOffset: { width: 0, height: 4 }, shadowRadius: 8 }}>
                <Ionicons name="people" size={14} color="#fff" />
                <Text style={{ color: '#fff', fontFamily: 'Inter_600SemiBold', fontSize: 13 }}>Live Map</Text>
              </LinearGradient>
            </View>
          </View>

          {/* Stories System */}
          <StoryCarousel />

          {/* Marketplace Promo Card */}
          <Pressable onPress={() => router.push('/marketplace')} style={{ marginHorizontal: 16, marginTop: 24, borderRadius: 20, overflow: 'hidden' }}>
            <LinearGradient colors={['#F59E0B', '#D97706']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ padding: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flex: 1, paddingRight: 16 }}>
                <Text style={{ color: '#fff', fontFamily: 'Montserrat_700Bold', fontSize: 20, marginBottom: 4 }}>Campus Market</Text>
                <Text style={{ color: 'rgba(255,255,255,0.9)', fontFamily: 'Inter_500Medium', fontSize: 13, lineHeight: 18 }}>Buy and sell books, cycles, and essentials safely with students.</Text>
              </View>
              <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="cart" size={24} color="#fff" />
              </View>
            </LinearGradient>
          </Pressable>

          {/* Roommate Promo Card */}
          <Pressable onPress={() => router.push('/roommates')} style={{ marginHorizontal: 16, marginTop: 12, borderRadius: 20, overflow: 'hidden' }}>
            <LinearGradient colors={['#EC4899', '#BE185D']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ padding: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flex: 1, paddingRight: 16 }}>
                <Text style={{ color: '#fff', fontFamily: 'Montserrat_700Bold', fontSize: 20, marginBottom: 4 }}>Find a Roommate</Text>
                <Text style={{ color: 'rgba(255,255,255,0.9)', fontFamily: 'Inter_500Medium', fontSize: 13, lineHeight: 18 }}>Swipe right to find your perfect flatmate.</Text>
              </View>
              <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="heart" size={24} color="#fff" />
              </View>
            </LinearGradient>
          </Pressable>

          {/* Events Promo Card */}
          <Pressable onPress={() => router.push('/events')} style={{ marginHorizontal: 16, marginTop: 12, borderRadius: 20, overflow: 'hidden' }}>
            <LinearGradient colors={['#8B5CF6', '#6D28D9']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ padding: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flex: 1, paddingRight: 16 }}>
                <Text style={{ color: '#fff', fontFamily: 'Montserrat_700Bold', fontSize: 20, marginBottom: 4 }}>Campus Events</Text>
                <Text style={{ color: 'rgba(255,255,255,0.9)', fontFamily: 'Inter_500Medium', fontSize: 13, lineHeight: 18 }}>Fests, hackathons, and parties happening near you.</Text>
              </View>
              <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="calendar" size={24} color="#fff" />
              </View>
            </LinearGradient>
          </Pressable>

          {/* Smart Categories */}
          <View style={{ marginTop: 24 }}>
            <SectionHeader title="Discover Campus" subtitle="What's happening around you." />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
              {categories.map((category) => {
                const isActive = activeCategory === category.id;
                return (
                  <Pressable key={category.id} onPress={() => {
                    Haptics.selectionAsync();
                    setActiveCategory(isActive ? null : category.id);
                  }}>
                    <View style={{
                      paddingHorizontal: 16, paddingVertical: 10, borderRadius: 999,
                      backgroundColor: isActive ? category.gradient[0] : theme.surface,
                      borderWidth: 1, borderColor: isActive ? category.gradient[0] : theme.border,
                      flexDirection: 'row', alignItems: 'center', gap: 6
                    }}>
                      <Ionicons name={category.icon as any} size={14} color={isActive ? '#fff' : theme.textMuted} />
                      <Text style={{ color: isActive ? '#fff' : theme.textMuted, fontFamily: 'Inter_600SemiBold', fontSize: 13 }}>
                        {category.label}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {/* Smart Recommendations Engine */}
          {recommendationsData?.timeOfDay && (
            <View style={{ padding: 16, borderRadius: 24, backgroundColor: theme.accentSoft, borderWidth: 1, borderColor: theme.accent + '33' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <Ionicons name={recommendationsData.timeOfDay === 'MORNING' ? 'sunny' : recommendationsData.timeOfDay === 'EVENING' ? 'partly-sunny' : 'moon'} size={20} color={theme.accent} />
                <Text style={{ color: theme.accent, fontFamily: 'Montserrat_700Bold', fontSize: 16 }}>
                  {recommendationsData.timeOfDay.toLowerCase().replace(/^\w/, (c: string) => c.toUpperCase())} Essentials
                </Text>
              </View>
              {recommendationsData.nearbyEssentials?.food?.length > 0 ? (
                <Text style={{ color: theme.text, fontFamily: 'Inter_500Medium', fontSize: 14 }}>
                  Top pick: {recommendationsData.nearbyEssentials.food[0].title}
                </Text>
              ) : (
                <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', fontSize: 13 }}>
                  Discover local spots below.
                </Text>
              )}
            </View>
          )}

          {/* Trending Near You */}
          {trendingHostelsData?.pages[0]?.posts?.length > 0 && (
            <View>
              <SectionHeader title="Trending Hostels" subtitle={`Top rated stays near ${selectedUniversity || 'campus'}`} action="See all" />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14, paddingBottom: 6 }}>
                {trendingHostelsData.pages[0].posts.map((place: any) => (
                  <TrendingCard key={place.id} item={place} />
                ))}
              </ScrollView>
            </View>
          )}

          {trendingFoodData?.pages[0]?.posts?.length > 0 && (
            <View>
              <SectionHeader title="Trending Food Places" subtitle="Highest hygiene & taste scores nearby." action="See all" />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14, paddingBottom: 6 }}>
                {trendingFoodData.pages[0].posts.map((place: any) => (
                  <TrendingCard key={place.id} item={place} />
                ))}
              </ScrollView>
            </View>
          )}

          <SectionHeader
            title={selectedUniversity ? `Live Feed · ${selectedUniversity}` : 'Live Campus Feed'}
            subtitle={activeCategory ? `Showing ${activeCategory}` : 'Real-time discussions and reviews nearby.'}
          />
        </View>
      }
      renderItem={({ item }) => <PostCard post={item} />}
      ListEmptyComponent={
        isFeedLoading ? (
          <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 40 }}>
            <ActivityIndicator color={theme.accent} size="large" />
          </View>
        ) : (
          <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 60, gap: 12 }}>
            <Ionicons name="location-outline" size={48} color={theme.textMuted} />
            <Text style={{ color: theme.textMuted, fontFamily: 'Inter_500Medium', fontSize: 16 }}>
              No nearby posts found
            </Text>
            <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', fontSize: 14, textAlign: 'center', maxWidth: 260 }}>
              Be the first to share a review, alert, or event happening near you!
            </Text>
          </View>
        )
      }
      ListFooterComponent={
        isFetchingNextPage ? (
          <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 20 }}>
            <ActivityIndicator color={theme.accent} size="small" />
          </View>
        ) : null
      }
    />
  );
}

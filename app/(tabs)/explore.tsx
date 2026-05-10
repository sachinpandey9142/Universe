import { FlatList, Pressable, ScrollView, Text, View, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { categories, trendingPlaces } from '@/data/mock';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';
import { SearchBar } from '@/components/SearchBar';
import { SectionHeader } from '@/components/SectionHeader';
import { MapPreview } from '@/components/MapPreview';
import { CategoryCard } from '@/components/CategoryCard';
import { TrendingCard } from '@/components/TrendingCard';
import { PostCard } from '@/components/PostCard';
import { useExploreFeed, useTrendingHostels, useTrendingFoodPlaces } from '@/hooks/useExploreFeed';

export default function ExploreScreen() {
  const theme = getTheme(useAppStore((state) => state.theme));
  const university = useAppStore((state) => state.selectedUniversity);

  const {
    data: feedData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading: isFeedLoading,
    refetch: refetchFeed,
    isRefetching,
  } = useExploreFeed();

  const feed = feedData?.pages.flatMap((page) => page.posts) ?? [];

  return (
    <FlatList
      data={feed}
      keyExtractor={(item, index) => `${item.id}-${index}`}
      contentContainerStyle={{ padding: 20, paddingBottom: 110, backgroundColor: theme.background }}
      onRefresh={() => refetchFeed()}
      refreshing={isRefetching}
      onEndReached={() => {
        if (hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      }}
      onEndReachedThreshold={0.5}
      ListHeaderComponent={
        <View style={{ gap: 18 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Pressable
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
                paddingHorizontal: 14,
                paddingVertical: 10,
                borderRadius: 18,
                backgroundColor: theme.surface,
                borderWidth: 1,
                borderColor: theme.border,
              }}
            >
              <Ionicons name="location-outline" size={16} color={theme.accent} />
              <Text style={{ color: theme.text, fontFamily: 'Inter_600SemiBold', fontSize: 13 }}>
                {university}
              </Text>
              <Ionicons name="chevron-down" size={14} color={theme.textMuted} />
            </Pressable>
            <Pressable
              style={{
                width: 44,
                height: 44,
                borderRadius: 16,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: theme.surface,
                borderWidth: 1,
                borderColor: theme.border,
              }}
            >
              <Ionicons name="notifications-outline" size={20} color={theme.text} />
            </Pressable>
          </View>

          <SearchBar />
          <MapPreview />

          <View>
            <SectionHeader title="Discover nearby" subtitle="Campus-first places, powered by students." />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
              {categories.map((category) => (
                <View key={category.id} style={{ width: '48%' }}>
                  <CategoryCard
                    id={category.id}
                    label={category.label}
                    subtitle={category.subtitle}
                    gradient={category.gradient as [string, string]}
                  />
                </View>
              ))}
            </View>
          </View>

          <View>
            <SectionHeader title="Trending now" subtitle="What students are actually talking about." action="See all" />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14, paddingBottom: 6 }}>
              {trendingPlaces.map((place) => (
                <TrendingCard key={place.id} item={place} />
              ))}
            </ScrollView>
          </View>

          <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap', marginTop: 6 }}>
            <Chip label="AI picks" active />
            <Chip label="Verified stays" />
            <Chip label="Late-night food" />
            <Chip label="Study spots" />
          </View>

          <SectionHeader title="Student feed" subtitle="Reviews, alerts, events, and local recommendations." />
        </View>
      }
      renderItem={({ item }) => <PostCard post={item} />}
      ListEmptyComponent={
        isFeedLoading ? (
          <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 40 }}>
            <ActivityIndicator color={theme.accent} size="large" />
          </View>
        ) : (
          <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 40 }}>
            <Text style={{ color: theme.textMuted, fontFamily: 'Inter_500Medium' }}>No posts yet</Text>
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

function Chip({ label, active = false }: { label: string; active?: boolean }) {
  const theme = getTheme(useAppStore.getState().theme);
  return (
    <View style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: active ? theme.accentSoft : theme.surface, borderWidth: 1, borderColor: theme.border }}>
      <Text style={{ color: active ? theme.accent : theme.textMuted, fontFamily: 'Inter_600SemiBold', fontSize: 12 }}>
        {label}
      </Text>
    </View>
  );
}
            <Pressable style={{ width: 44, height: 44, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border }}>
              <Ionicons name="notifications-outline" size={20} color={theme.text} />
            </Pressable>
          </View>

          <SearchBar />
          <MapPreview />

          <View>
            <SectionHeader title="Discover nearby" subtitle="Campus-first places, powered by students." />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
              {categories.map((category) => (
                <View key={category.id} style={{ width: '48%' }}>
                  <CategoryCard id={category.id} label={category.label} subtitle={category.subtitle} gradient={category.gradient as [string, string]} />
                </View>
              ))}
            </View>
          </View>

          <View>
            <SectionHeader title="Trending now" subtitle="What students are actually talking about." action="See all" />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14, paddingBottom: 6 }}>
              {trendingPlaces.map((place) => (
                <TrendingCard key={place.id} item={place} />
              ))}
            </ScrollView>
          </View>

          <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap', marginTop: 6 }}>
            <Chip label="AI picks" active />
            <Chip label="Verified stays" />
            <Chip label="Late-night food" />
            <Chip label="Study spots" />
          </View>

          <SectionHeader title="Student feed" subtitle="Reviews, alerts, events, and local recommendations." />
        </View>
      }
      renderItem={({ item }) => <PostCard post={item} />}
    />
  );
}

function Chip({ label, active = false }: { label: string; active?: boolean }) {
  const theme = getTheme(useAppStore.getState().theme);
  return (
    <View style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: active ? theme.accentSoft : theme.surface, borderWidth: 1, borderColor: theme.border }}>
      <Text style={{ color: active ? theme.accent : theme.textMuted, fontFamily: 'Inter_600SemiBold', fontSize: 12 }}>{label}</Text>
    </View>
  );
}

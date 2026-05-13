import { FlatList, Pressable, Text, View, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { posts } from '@/data/mock';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';
import { PostCard } from '@/components/PostCard';
import { useExploreFeed } from '@/hooks/useExploreFeed';

const feedTabs = ['For You', 'Following', 'Campus', 'Hostel', 'Clubs'];
const categoryChips = ['All', 'Discussion', 'Events', 'Help', 'Review', 'Marketplace'];

export default function ExploreScreen() {
  const theme = getTheme(useAppStore((state) => state.theme));
  const { data: feedData, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, refetch, isRefetching } = useExploreFeed();
  const feed = feedData?.pages.flatMap((page) => page.posts) ?? [];

  const displayPosts = feed.length > 0 ? feed : posts;

  return (
    <FlatList
      data={displayPosts}
      keyExtractor={(item, index) => `${item.id}-${index}`}
      contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 110, backgroundColor: theme.background }}
      onRefresh={() => refetch()}
      refreshing={isRefetching}
      onEndReached={() => { if (hasNextPage && !isFetchingNextPage) fetchNextPage(); }}
      onEndReachedThreshold={0.5}
      ListHeaderComponent={
        <View style={{ gap: 0 }}>
          {/* Header */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4, marginBottom: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
              <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 22, letterSpacing: -1 }}>uni</Text>
              <Text style={{ color: theme.accent, fontFamily: 'Montserrat_700Bold', fontSize: 22, letterSpacing: -1 }}>Verse</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <Ionicons name="search-outline" size={20} color={theme.textMuted} />
              <View style={{ position: 'relative' }}>
                <Ionicons name="notifications-outline" size={20} color={theme.textMuted} />
                <View style={{ position: 'absolute', top: -2, right: -2, width: 8, height: 8, borderRadius: 4, backgroundColor: theme.accent }} />
              </View>
              <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: theme.accent, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: '#000', fontFamily: 'Montserrat_700Bold', fontSize: 11 }}>A</Text>
              </View>
            </View>
          </View>

          {/* Tab Navigation */}
          <View style={{ flexDirection: 'row', gap: 0, paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: theme.border, marginBottom: 4 }}>
            {feedTabs.map((tab, index) => (
              <View key={tab} style={{ position: 'relative', paddingHorizontal: 14, paddingVertical: 8 }}>
                <Text style={{ color: index === 0 ? theme.accent : theme.textMuted, fontFamily: 'Inter_600SemiBold', fontSize: 13 }}>
                  {tab}
                </Text>
                {index === 0 ? (
                  <View style={{ position: 'absolute', bottom: -1, left: 14, right: 14, height: 2.5, backgroundColor: theme.accent, borderRadius: 4 }} />
                ) : null}
              </View>
            ))}
          </View>

          {/* Create Post Bar */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, marginVertical: 12, backgroundColor: theme.surface, borderRadius: 16, borderWidth: 1, borderColor: theme.border }}>
            <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: theme.accent, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: '#000', fontFamily: 'Montserrat_700Bold', fontSize: 12 }}>Y</Text>
            </View>
            <Text style={{ flex: 1, color: theme.textMuted, fontFamily: 'Inter_400Regular', fontSize: 14 }}>Create a post...</Text>
            <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: theme.accent, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="add" size={18} color="#000" />
            </View>
          </View>

          {/* Category Chips */}
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
            {categoryChips.map((chip, index) => (
              <View key={chip} style={{ paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, backgroundColor: index === 0 ? theme.accent : 'rgba(255,255,255,0.03)', borderWidth: 1, borderColor: index === 0 ? theme.accent : theme.border }}>
                <Text style={{ color: index === 0 ? '#000' : theme.textMuted, fontFamily: 'Inter_600SemiBold', fontSize: 12 }}>
                  {chip}
                </Text>
              </View>
            ))}
          </View>
        </View>
      }
      renderItem={({ item }) => <PostCard post={item} />}
      ListEmptyComponent={
        isLoading ? (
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

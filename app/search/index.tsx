import { useMemo, useState } from 'react';
import { View, Text, TextInput, Pressable, FlatList, ActivityIndicator } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';
import { api } from '@/utils/api';

export default function SearchScreen() {
  const theme = getTheme(useAppStore((state) => state.theme));
  const params = useLocalSearchParams<{ q?: string }>();
  const [query, setQuery] = useState(params.q ?? '');
  const [recent, setRecent] = useState<string[]>([]);

  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey: ['universal-search', query],
    queryFn: async () => {
      const { data } = await api.get(`/search?q=${encodeURIComponent(query.trim())}`);
      return data;
    },
    enabled: query.trim().length >= 2,
    staleTime: 1000 * 20,
  });

  const trending = useMemo(() => ['hostel near campus', 'coding meetup', 'second hand books', 'roommate'], []);

  const records = useMemo(() => {
    if (!data) return [];
    const posts = (data.posts ?? []).map((item: any) => ({
      id: `post-${item._id}`,
      title: item.caption,
      subtitle: item.type,
      route: '/(tabs)/explore',
    }));

    const places = (data.places ?? []).map((item: any) => ({
      id: `place-${item._id}`,
      title: item.title,
      subtitle: item.address ?? 'Campus place',
      route: '/(tabs)/explore',
    }));

    const users = (data.users ?? []).map((item: any) => ({
      id: `user-${item._id}`,
      title: item.username,
      subtitle: item.fullName ?? item.level ?? 'Student',
      route: '/(tabs)/profile',
    }));

    return [...posts, ...places, ...users];
  }, [data]);

  const submitSearch = () => {
    const q = query.trim();
    if (q.length < 2) return;
    Haptics.selectionAsync();
    setRecent((prev) => [q, ...prev.filter((item) => item !== q)].slice(0, 8));
    refetch();
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <Stack.Screen options={{ title: 'Search', headerShadowVisible: false, headerStyle: { backgroundColor: theme.background }, headerTintColor: theme.text }} />

      <View style={{ padding: 16, gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', borderRadius: 14, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.surface, paddingHorizontal: 12, height: 46 }}>
          <Ionicons name="search" size={18} color={theme.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search posts, people, places"
            placeholderTextColor={theme.textMuted}
            style={{ flex: 1, marginLeft: 8, color: theme.text, fontFamily: 'Inter_400Regular' }}
            returnKeyType="search"
            onSubmitEditing={submitSearch}
          />
          {isFetching ? <ActivityIndicator color={theme.accent} size="small" /> : null}
        </View>

        {recent.length > 0 ? (
          <View style={{ gap: 8 }}>
            <Text style={{ color: theme.textMuted, fontFamily: 'Inter_500Medium' }}>Recent</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {recent.map((item) => (
                <Pressable key={item} onPress={() => setQuery(item)} style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.surface }}>
                  <Text style={{ color: theme.text, fontFamily: 'Inter_500Medium', fontSize: 12 }}>{item}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}

        <View style={{ gap: 8 }}>
          <Text style={{ color: theme.textMuted, fontFamily: 'Inter_500Medium' }}>Trending</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {trending.map((item) => (
              <Pressable key={item} onPress={() => setQuery(item)} style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.surface }}>
                <Text style={{ color: theme.text, fontFamily: 'Inter_500Medium', fontSize: 12 }}>{item}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </View>

      <FlatList
        data={records}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 40, gap: 10 }}
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator color={theme.accent} style={{ marginTop: 30 }} />
          ) : (
            <View style={{ alignItems: 'center', paddingTop: 40, gap: 8 }}>
              <Ionicons name="search-outline" size={34} color={theme.textMuted} />
              <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular' }}>Search campus content, communities, and users</Text>
            </View>
          )
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => {
              Haptics.selectionAsync();
              router.push(item.route as any);
            }}
            style={{ borderWidth: 1, borderColor: theme.border, borderRadius: 14, backgroundColor: theme.surface, padding: 12 }}
          >
            <Text style={{ color: theme.text, fontFamily: 'Montserrat_600SemiBold' }} numberOfLines={1}>{item.title}</Text>
            <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', marginTop: 4 }} numberOfLines={1}>{item.subtitle}</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

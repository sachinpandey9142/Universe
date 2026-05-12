import { View, Text, FlatList, Pressable, TextInput, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Image } from 'expo-image';
import { Stack, router } from 'expo-router';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';
import { api } from '@/utils/api';
import * as Haptics from 'expo-haptics';

export default function MarketplaceScreen() {
  const theme = getTheme(useAppStore((state) => state.theme));
  const { campusLatitude, campusLongitude } = useAppStore();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string | null>(null);

  const categories = [
    { id: 'books', icon: 'book' },
    { id: 'electronics', icon: 'laptop' },
    { id: 'furniture', icon: 'bed' },
    { id: 'vehicles', icon: 'bicycle' },
    { id: 'hostel', icon: 'home' },
  ];

  const { data: items, isLoading } = useQuery({
    queryKey: ['marketplace', category, search, campusLatitude, campusLongitude],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (category) params.append('category', category);
      if (search) params.append('search', search);
      if (campusLatitude) params.append('lat', campusLatitude.toString());
      if (campusLongitude) params.append('lng', campusLongitude.toString());
      
      const { data } = await api.get(`/marketplace?${params.toString()}`);
      return data.data;
    },
  });

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <Stack.Screen options={{ title: 'Campus Market', headerShadowVisible: false, headerStyle: { backgroundColor: theme.background }, headerTintColor: theme.text }} />

      <View style={{ padding: 16, gap: 16 }}>
        <View style={[styles.searchBar, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Ionicons name="search" size={20} color={theme.textMuted} />
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="Search books, cycles..."
            placeholderTextColor={theme.textMuted}
            value={search}
            onChangeText={setSearch}
          />
        </View>

        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={categories}
          contentContainerStyle={{ gap: 10 }}
          renderItem={({ item }) => {
            const isActive = category === item.id;
            return (
              <Pressable
                onPress={() => {
                  Haptics.selectionAsync();
                  setCategory(isActive ? null : item.id);
                }}
                style={[styles.categoryChip, { 
                  backgroundColor: isActive ? theme.accent : theme.surface,
                  borderColor: isActive ? theme.accent : theme.border
                }]}
              >
                <Ionicons name={item.icon as any} size={16} color={isActive ? '#fff' : theme.text} />
                <Text style={{ color: isActive ? '#fff' : theme.text, fontFamily: 'Inter_600SemiBold', fontSize: 13, textTransform: 'capitalize' }}>
                  {item.id}
                </Text>
              </Pressable>
            );
          }}
        />
      </View>

      {isLoading ? (
        <ActivityIndicator color={theme.accent} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item: any) => item._id}
          numColumns={2}
          contentContainerStyle={{ padding: 8 }}
          columnWrapperStyle={{ justifyContent: 'space-between' }}
          renderItem={({ item }) => (
            <Pressable style={[styles.itemCard, { backgroundColor: theme.surface, borderColor: theme.border }]} onPress={() => router.push(`/marketplace/${item._id}`)}>
              <Image source={{ uri: item.images[0] || 'https://via.placeholder.com/200' }} style={styles.itemImage} contentFit="cover" />
              <View style={{ padding: 12 }}>
                <Text style={{ color: theme.text, fontFamily: 'Montserrat_600SemiBold', fontSize: 14 }} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={{ color: theme.accent, fontFamily: 'Montserrat_700Bold', fontSize: 16, marginTop: 4 }}>
                  ₹{item.price}
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 6 }}>
                  <Image source={{ uri: item.seller?.avatarUrl || 'https://via.placeholder.com/50' }} style={{ width: 16, height: 16, borderRadius: 8 }} />
                  <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', fontSize: 11 }} numberOfLines={1}>
                    {item.seller?.username} {item.seller?.level && `· ${item.seller.level}`}
                  </Text>
                </View>
              </View>
            </Pressable>
          )}
        />
      )}

      {/* Floating Add Button */}
      <Pressable style={[styles.fab, { backgroundColor: theme.accent }]} onPress={() => router.push('/marketplace/new')}>
        <Ionicons name="add" size={28} color="#fff" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  searchBar: { flexDirection: 'row', alignItems: 'center', height: 48, borderRadius: 12, borderWidth: 1, paddingHorizontal: 16, gap: 10 },
  searchInput: { flex: 1, fontFamily: 'Inter_400Regular', fontSize: 15 },
  categoryChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, gap: 6 },
  itemCard: { width: '48%', borderRadius: 16, borderWidth: 1, marginBottom: 16, overflow: 'hidden' },
  itemImage: { width: '100%', height: 140 },
  fab: { position: 'absolute', bottom: 30, right: 20, width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 6, elevation: 6 },
});

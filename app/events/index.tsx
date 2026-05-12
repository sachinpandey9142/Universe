import { View, Text, FlatList, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Image } from 'expo-image';
import { Stack, router } from 'expo-router';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';
import { api } from '@/utils/api';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';

export default function EventsScreen() {
  const theme = getTheme(useAppStore((state) => state.theme));
  const userId = useAppStore((state) => state.user?.id);
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<string>('upcoming');

  const { data: events, isLoading } = useQuery({
    queryKey: ['campus-events', filter],
    queryFn: async () => {
      const { data } = await api.get(`/events?status=${filter}`);
      return data.data;
    },
  });

  const { mutate: rsvp } = useMutation({
    mutationFn: async (eventId: string) => {
      const { data } = await api.post(`/events/${eventId}/rsvp`);
      return data;
    },
    onSuccess: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      queryClient.invalidateQueries({ queryKey: ['campus-events'] });
    }
  });

  const renderEvent = ({ item }: { item: any }) => {
    const startDate = new Date(item.startDate);
    const day = startDate.getDate();
    const month = startDate.toLocaleString('default', { month: 'short' });
    const isAttending = (item.attendees ?? []).some((att: any) => {
      const id = typeof att === 'string' ? att : att?._id;
      return String(id) === String(userId);
    });

    return (
      <Pressable style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]} onPress={() => router.push(`/events/${item._id}`)}>
        {item.coverImage ? (
          <Image source={{ uri: item.coverImage }} style={styles.cover} contentFit="cover" />
        ) : (
          <LinearGradient colors={['#6366f1', '#4f46e5']} style={styles.cover} />
        )}
        
        <View style={styles.dateBadge}>
          <Text style={{ color: '#EF4444', fontFamily: 'Montserrat_700Bold', fontSize: 12 }}>{month.toUpperCase()}</Text>
          <Text style={{ color: '#000', fontFamily: 'Montserrat_700Bold', fontSize: 20 }}>{day}</Text>
        </View>

        <View style={{ padding: 16 }}>
          <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 18 }} numberOfLines={1}>{item.title}</Text>
          <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', fontSize: 13, marginTop: 4 }}>{item.locationName}</Text>
          
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Ionicons name="people" size={16} color={theme.textMuted} />
              <Text style={{ color: theme.textMuted, fontFamily: 'Inter_500Medium', fontSize: 13 }}>{item.attendees.length} attending</Text>
            </View>
            <Pressable 
              style={[styles.rsvpBtn, { backgroundColor: isAttending ? theme.surface : theme.accent, borderColor: theme.accent, borderWidth: 1 }]}
              onPress={(event) => {
                event.stopPropagation();
                rsvp(item._id);
              }}
            >
              <Text style={{ color: isAttending ? theme.accent : '#fff', fontFamily: 'Inter_600SemiBold', fontSize: 13 }}>
                {isAttending ? 'Attending' : 'RSVP'}
              </Text>
            </Pressable>
          </View>
        </View>
      </Pressable>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <Stack.Screen options={{ title: 'Campus Events', headerShadowVisible: false, headerStyle: { backgroundColor: theme.background }, headerTintColor: theme.text }} />

      <View style={{ flexDirection: 'row', padding: 16, gap: 12 }}>
        <Pressable onPress={() => setFilter('upcoming')} style={[styles.filterChip, { backgroundColor: filter === 'upcoming' ? theme.accent : theme.surface }]}>
          <Text style={{ color: filter === 'upcoming' ? '#fff' : theme.text, fontFamily: 'Inter_500Medium' }}>Upcoming</Text>
        </Pressable>
        <Pressable onPress={() => setFilter('ongoing')} style={[styles.filterChip, { backgroundColor: filter === 'ongoing' ? theme.accent : theme.surface }]}>
          <Text style={{ color: filter === 'ongoing' ? '#fff' : theme.text, fontFamily: 'Inter_500Medium' }}>Live Now</Text>
        </Pressable>
      </View>

      {isLoading ? (
        <ActivityIndicator color={theme.accent} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={events}
          keyExtractor={(item: any) => item._id}
          contentContainerStyle={{ padding: 16, gap: 16 }}
          renderItem={renderEvent}
        />
      )}

      {/* Floating Add Button */}
      <Pressable style={[styles.fab, { backgroundColor: theme.accent }]} onPress={() => router.push('/events/new')}>
        <Ionicons name="add" size={28} color="#fff" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  filterChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  card: { borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
  cover: { width: '100%', height: 160 },
  dateBadge: { position: 'absolute', top: 16, right: 16, backgroundColor: '#fff', borderRadius: 12, padding: 8, alignItems: 'center', minWidth: 50 },
  rsvpBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  fab: { position: 'absolute', bottom: 30, right: 20, width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 6, elevation: 6 },
});

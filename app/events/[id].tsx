import { View, Text, Pressable, ActivityIndicator, ScrollView, Alert } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/utils/api';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';

export default function EventDetailScreen() {
  const theme = getTheme(useAppStore((state) => state.theme));
  const userId = useAppStore((state) => state.user?.id);
  const params = useLocalSearchParams<{ id: string }>();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['event-detail', params.id],
    queryFn: async () => {
      const { data } = await api.get(`/events/${params.id}`);
      return data.data;
    },
    enabled: !!params.id,
  });

  const { mutate: toggleRsvp, isPending } = useMutation({
    mutationFn: async () => {
      const { data } = await api.post(`/events/${params.id}/rsvp`);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['event-detail', params.id] });
      queryClient.invalidateQueries({ queryKey: ['campus-events'] });
    },
    onError: () => Alert.alert('RSVP failed', 'Please try again.'),
  });

  if (isLoading || !data) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.background, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={theme.accent} />
      </View>
    );
  }

  const attendees: any[] = data.attendees ?? [];
  const isAttending = attendees.some((att) => (typeof att === 'string' ? att : att._id) === userId);

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12, backgroundColor: theme.background, flexGrow: 1 }}>
      <Stack.Screen options={{ title: 'Event Details', headerShadowVisible: false, headerStyle: { backgroundColor: theme.background }, headerTintColor: theme.text }} />

      <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 24 }}>{data.title}</Text>
      <Text style={{ color: theme.textMuted, fontFamily: 'Inter_500Medium' }}>{data.locationName}</Text>
      <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular' }}>{new Date(data.startDate).toLocaleString()}</Text>

      <View style={{ borderWidth: 1, borderColor: theme.border, borderRadius: 14, padding: 12, backgroundColor: theme.surface }}>
        <Text style={{ color: theme.text, fontFamily: 'Inter_400Regular', lineHeight: 22 }}>{data.description}</Text>
      </View>

      <Text style={{ color: theme.textMuted, fontFamily: 'Inter_500Medium' }}>{attendees.length} attending</Text>

      <Pressable
        onPress={() => toggleRsvp()}
        disabled={isPending}
        style={{ height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: isAttending ? theme.surface : theme.accent, borderWidth: 1, borderColor: theme.accent }}
      >
        <Text style={{ color: isAttending ? theme.accent : '#fff', fontFamily: 'Inter_600SemiBold' }}>{isAttending ? 'Cancel RSVP' : 'RSVP Now'}</Text>
      </Pressable>
    </ScrollView>
  );
}

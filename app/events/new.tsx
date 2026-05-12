import { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, Alert } from 'react-native';
import { Stack, router } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';
import { api } from '@/utils/api';

export default function CreateEventScreen() {
  const theme = getTheme(useAppStore((state) => state.theme));
  const { campusLatitude, campusLongitude, selectedUniversity } = useAppStore();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [locationName, setLocationName] = useState(selectedUniversity ? `${selectedUniversity} Campus` : '');
  const [startDate, setStartDate] = useState(new Date(Date.now() + 3600000).toISOString().slice(0, 16));

  const { mutateAsync, isPending } = useMutation({
    mutationFn: async () => {
      const payload = {
        title,
        description,
        type: 'meetup',
        startDate: new Date(startDate).toISOString(),
        locationName,
        location: {
          type: 'Point',
          coordinates: [campusLongitude ?? 77.2, campusLatitude ?? 28.6],
        },
      };
      const { data } = await api.post('/events', payload);
      return data;
    },
  });

  const submit = async () => {
    if (title.trim().length < 3 || description.trim().length < 10) {
      Alert.alert('Incomplete details', 'Please provide a longer title and description.');
      return;
    }

    try {
      await mutateAsync();
      Alert.alert('Event created', 'Your event is now visible to the campus.');
      router.replace('/events');
    } catch {
      Alert.alert('Creation failed', 'Please check your details and try again.');
    }
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12, backgroundColor: theme.background, flexGrow: 1 }}>
      <Stack.Screen options={{ title: 'Create Event', headerShadowVisible: false, headerStyle: { backgroundColor: theme.background }, headerTintColor: theme.text }} />

      <Field label="Title" value={title} setValue={setTitle} theme={theme} />
      <Field label="Description" value={description} setValue={setDescription} multiline theme={theme} />
      <Field label="Location" value={locationName} setValue={setLocationName} theme={theme} />
      <Field label="Start (YYYY-MM-DDTHH:mm)" value={startDate} setValue={setStartDate} theme={theme} />

      <Pressable onPress={submit} disabled={isPending} style={{ height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.accent }}>
        <Text style={{ color: '#fff', fontFamily: 'Inter_600SemiBold' }}>{isPending ? 'Creating...' : 'Create Event'}</Text>
      </Pressable>
    </ScrollView>
  );
}

function Field({ label, value, setValue, theme, multiline }: { label: string; value: string; setValue: (v: string) => void; theme: ReturnType<typeof getTheme>; multiline?: boolean }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ color: theme.textMuted, fontFamily: 'Inter_500Medium' }}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={setValue}
        multiline={multiline}
        style={{ borderWidth: 1, borderColor: theme.border, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, minHeight: multiline ? 100 : 44, color: theme.text, textAlignVertical: multiline ? 'top' : 'center' }}
      />
    </View>
  );
}

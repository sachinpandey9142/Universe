import { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, Alert } from 'react-native';
import { Stack, router } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';
import { api } from '@/utils/api';

const categories = ['books', 'electronics', 'furniture', 'vehicles', 'hostel', 'other'] as const;
const conditions = ['new', 'like-new', 'good', 'fair', 'poor'] as const;

export default function CreateListingScreen() {
  const theme = getTheme(useAppStore((state) => state.theme));
  const { campusLatitude, campusLongitude, selectedUniversity } = useAppStore();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState<(typeof categories)[number]>('books');
  const [condition, setCondition] = useState<(typeof conditions)[number]>('good');

  const { mutateAsync, isPending } = useMutation({
    mutationFn: async () => {
      const payload = {
        title,
        description,
        price: Number(price),
        category,
        condition,
        isNegotiable: true,
        images: ['https://via.placeholder.com/600x400'],
        location: {
          type: 'Point',
          coordinates: [campusLongitude ?? 77.2, campusLatitude ?? 28.6],
        },
        locationName: selectedUniversity ? `${selectedUniversity} Campus` : 'Campus',
      };
      const { data } = await api.post('/marketplace', payload);
      return data;
    },
  });

  const submit = async () => {
    if (title.trim().length < 3 || description.trim().length < 10 || Number.isNaN(Number(price))) {
      Alert.alert('Invalid listing', 'Please add valid title, description, and numeric price.');
      return;
    }

    try {
      await mutateAsync();
      Alert.alert('Listing created', 'Your item is now live in marketplace.');
      router.replace('/marketplace');
    } catch {
      Alert.alert('Creation failed', 'Please check fields and try again.');
    }
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12, backgroundColor: theme.background, flexGrow: 1 }}>
      <Stack.Screen options={{ title: 'Create Listing', headerShadowVisible: false, headerStyle: { backgroundColor: theme.background }, headerTintColor: theme.text }} />

      <Field label="Title" value={title} setValue={setTitle} theme={theme} />
      <Field label="Description" value={description} setValue={setDescription} multiline theme={theme} />
      <Field label="Price" value={price} setValue={setPrice} theme={theme} keyboardType="numeric" />

      <Text style={{ color: theme.textMuted, fontFamily: 'Inter_500Medium' }}>Category</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {categories.map((item) => (
          <Pressable key={item} onPress={() => setCategory(item)} style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, borderWidth: 1, borderColor: category === item ? theme.accent : theme.border, backgroundColor: category === item ? theme.accentSoft : theme.surface }}>
            <Text style={{ color: category === item ? theme.accent : theme.text, fontFamily: 'Inter_500Medium' }}>{item}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={{ color: theme.textMuted, fontFamily: 'Inter_500Medium' }}>Condition</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {conditions.map((item) => (
          <Pressable key={item} onPress={() => setCondition(item)} style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, borderWidth: 1, borderColor: condition === item ? theme.accent : theme.border, backgroundColor: condition === item ? theme.accentSoft : theme.surface }}>
            <Text style={{ color: condition === item ? theme.accent : theme.text, fontFamily: 'Inter_500Medium' }}>{item}</Text>
          </Pressable>
        ))}
      </View>

      <Pressable onPress={submit} disabled={isPending} style={{ height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.accent }}>
        <Text style={{ color: '#fff', fontFamily: 'Inter_600SemiBold' }}>{isPending ? 'Creating...' : 'Create Listing'}</Text>
      </Pressable>
    </ScrollView>
  );
}

function Field({ label, value, setValue, theme, multiline, keyboardType }: { label: string; value: string; setValue: (v: string) => void; theme: ReturnType<typeof getTheme>; multiline?: boolean; keyboardType?: 'default' | 'numeric' }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ color: theme.textMuted, fontFamily: 'Inter_500Medium' }}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={setValue}
        multiline={multiline}
        keyboardType={keyboardType}
        style={{ borderWidth: 1, borderColor: theme.border, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, minHeight: multiline ? 100 : 44, color: theme.text, textAlignVertical: multiline ? 'top' : 'center' }}
      />
    </View>
  );
}

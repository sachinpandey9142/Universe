import { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { Stack, useLocalSearchParams, router } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/utils/api';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';

export default function EditListingScreen() {
  const theme = getTheme(useAppStore((state) => state.theme));
  const params = useLocalSearchParams<{ id: string }>();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['marketplace-item-edit', params.id],
    queryFn: async () => {
      const { data } = await api.get(`/marketplace/${params.id}`);
      return data.data;
    },
    enabled: !!params.id,
  });

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');

  const { mutateAsync: saveChanges, isPending } = useMutation({
    mutationFn: async () => {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        price: Number(price),
      };
      const { data } = await api.patch(`/marketplace/${params.id}`, payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['marketplace-item', params.id] });
      queryClient.invalidateQueries({ queryKey: ['marketplace-item-edit', params.id] });
      queryClient.invalidateQueries({ queryKey: ['marketplace'] });
    },
  });

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.background }}>
        <ActivityIndicator color={theme.accent} />
      </View>
    );
  }

  const initialTitle = title || data?.title || '';
  const initialDescription = description || data?.description || '';
  const initialPrice = price || String(data?.price ?? '');

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12, backgroundColor: theme.background, flexGrow: 1 }}>
      <Stack.Screen options={{ title: 'Edit Listing', headerShadowVisible: false, headerStyle: { backgroundColor: theme.background }, headerTintColor: theme.text }} />

      <Field label="Title" value={initialTitle} setValue={setTitle} theme={theme} />
      <Field label="Description" value={initialDescription} setValue={setDescription} multiline theme={theme} />
      <Field label="Price" value={initialPrice} setValue={setPrice} keyboardType="numeric" theme={theme} />

      <Pressable
        onPress={async () => {
          try {
            await saveChanges();
            Alert.alert('Updated', 'Listing updated successfully.');
            router.replace(`/marketplace/${params.id}`);
          } catch {
            Alert.alert('Update failed', 'Please verify the fields and retry.');
          }
        }}
        disabled={isPending}
        style={{ height: 48, borderRadius: 14, backgroundColor: theme.accent, alignItems: 'center', justifyContent: 'center' }}
      >
        <Text style={{ color: '#fff', fontFamily: 'Inter_600SemiBold' }}>{isPending ? 'Saving...' : 'Save Changes'}</Text>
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

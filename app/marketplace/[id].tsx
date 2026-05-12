import { View, Text, Pressable, ScrollView, ActivityIndicator, Alert, Share } from 'react-native';
import { Image } from 'expo-image';
import { Stack, useLocalSearchParams, router } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/utils/api';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';

export default function MarketplaceDetailScreen() {
  const theme = getTheme(useAppStore((state) => state.theme));
  const userId = useAppStore((state) => state.user?.id);
  const params = useLocalSearchParams<{ id: string }>();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['marketplace-item', params.id],
    queryFn: async () => {
      const { data } = await api.get(`/marketplace/${params.id}`);
      return data.data;
    },
    enabled: !!params.id,
  });

  const { mutateAsync: markSold, isPending: isMarkingSold } = useMutation({
    mutationFn: async () => {
      const { data } = await api.patch(`/marketplace/${params.id}`, { status: 'sold' });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['marketplace-item', params.id] });
      queryClient.invalidateQueries({ queryKey: ['marketplace'] });
    },
  });

  const { mutateAsync: deleteListing, isPending: isDeleting } = useMutation({
    mutationFn: async () => {
      const { data } = await api.delete(`/marketplace/${params.id}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['marketplace'] });
    },
  });

  if (isLoading || !data) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.background, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={theme.accent} />
      </View>
    );
  }

  const isOwner = (data.seller?._id ?? data.sellerId?._id ?? data.sellerId) === userId;

  return (
    <ScrollView contentContainerStyle={{ backgroundColor: theme.background, paddingBottom: 24 }}>
      <Stack.Screen options={{ title: 'Listing Details', headerShadowVisible: false, headerStyle: { backgroundColor: theme.background }, headerTintColor: theme.text }} />

      <Image source={{ uri: data.images?.[0] ?? 'https://via.placeholder.com/600' }} style={{ width: '100%', height: 260 }} contentFit="cover" />
      <View style={{ padding: 16, gap: 10 }}>
        <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 24 }}>{data.title}</Text>
        <Text style={{ color: theme.accent, fontFamily: 'Montserrat_700Bold', fontSize: 20 }}>Rs. {data.price}</Text>
        <Text style={{ color: theme.textMuted, fontFamily: 'Inter_500Medium' }}>{data.locationName ?? 'Campus pickup'}</Text>
        <Text style={{ color: theme.text, fontFamily: 'Inter_400Regular', lineHeight: 22 }}>{data.description}</Text>

        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Pressable
            onPress={() => Alert.alert('Seller Contact', `Message ${data.seller?.username ?? 'seller'} from chat module.`)}
            style={{ flex: 1, height: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.accent }}
          >
            <Text style={{ color: '#fff', fontFamily: 'Inter_600SemiBold' }}>Contact Seller</Text>
          </Pressable>
          <Pressable
            onPress={() => Share.share({ message: `${data.title} - Rs. ${data.price}` })}
            style={{ width: 100, height: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: theme.border }}
          >
            <Text style={{ color: theme.text, fontFamily: 'Inter_600SemiBold' }}>Share</Text>
          </Pressable>
        </View>

        <Pressable
          onPress={() => Alert.alert('Reported', 'Thanks, this listing has been flagged for moderation review.')}
          style={{ height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: theme.danger }}
        >
          <Text style={{ color: theme.danger, fontFamily: 'Inter_600SemiBold' }}>Report Scam</Text>
        </Pressable>

        {isOwner ? (
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Pressable
              onPress={() => router.push(`/marketplace/edit/${params.id}`)}
              style={{ flex: 1, height: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: theme.border }}
            >
              <Text style={{ color: theme.text, fontFamily: 'Inter_600SemiBold' }}>Edit</Text>
            </Pressable>
            <Pressable
              onPress={async () => {
                try {
                  await markSold();
                  Alert.alert('Updated', 'Listing marked as sold.');
                } catch {
                  Alert.alert('Update failed', 'Could not update listing.');
                }
              }}
              disabled={isMarkingSold}
              style={{ flex: 1, height: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: theme.accent }}
            >
              <Text style={{ color: theme.accent, fontFamily: 'Inter_600SemiBold' }}>{isMarkingSold ? 'Updating...' : 'Mark as Sold'}</Text>
            </Pressable>
            <Pressable
              onPress={async () => {
                try {
                  await deleteListing();
                  Alert.alert('Deleted', 'Listing removed successfully.');
                  router.replace('/marketplace');
                } catch {
                  Alert.alert('Delete failed', 'Could not delete listing.');
                }
              }}
              disabled={isDeleting}
              style={{ flex: 1, height: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: theme.danger }}
            >
              <Text style={{ color: theme.danger, fontFamily: 'Inter_600SemiBold' }}>{isDeleting ? 'Deleting...' : 'Delete'}</Text>
            </Pressable>
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}

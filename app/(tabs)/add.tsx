import { ScrollView, Text, TextInput, View, Pressable, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { router } from 'expo-router';
import { useAppStore } from '@/store/useAppStore';
import { aiSuggestions } from '@/data/mock';
import { getTheme } from '@/theme/tokens';
import { SectionHeader } from '@/components/SectionHeader';
import { BadgeChip } from '@/components/BadgeChip';
import { GradientButton } from '@/components/GradientButton';
import { GlassCard } from '@/components/GlassCard';
import { useCreatePost } from '@/hooks/usePost';

const postTypes = [
  'Hostel Review',
  'Food Review',
  'Rental Recommendation',
  'Event Post',
  'Scam Alert',
  'General Social Post',
] as const;

export default function AddPostScreen() {
  const theme = getTheme(useAppStore((state) => state.theme));
  const { campusLatitude, campusLongitude, selectedUniversity, userCity, userState } = useAppStore();
  const [type, setType] = useState<(typeof postTypes)[number]>('General Social Post');
  const [caption, setCaption] = useState('');
  const [locationName, setLocationName] = useState(selectedUniversity ? `${selectedUniversity} Campus` : '');
  const [priceLabel, setPriceLabel] = useState('');
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [isLoadingMedia, setIsLoadingMedia] = useState(false);

  const suggestionChips = useMemo(() => aiSuggestions.slice(0, 5), []);

  const { mutateAsync: createPost, isPending } = useCreatePost();

  const handlePickImage = async (source: 'camera' | 'library') => {
    try {
      setIsLoadingMedia(true);
      
      // Dynamically import ImagePicker with fallback
      let ImagePicker;
      try {
        ImagePicker = await import('expo-image-picker');
      } catch {
        Alert.alert('Feature unavailable', 'Image picker is not yet available. Please try again later.');
        return;
      }

      let result;

      if (source === 'camera') {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          Alert.alert('Permission required', 'Camera permission is needed to capture photos.');
          return;
        }
        result = await ImagePicker.launchCameraAsync({
          mediaTypes: ['images'],
          quality: 0.8,
        });
      } else {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          Alert.alert('Permission required', 'Gallery permission is needed to upload photos.');
          return;
        }
        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          quality: 0.8,
        });
      }

      if (!result.canceled && result.assets?.[0]) {
        const asset = result.assets[0];
        setMediaUrls((prev) => [...prev, asset.uri]);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick image. Please try again.');
      console.error(error);
    } finally {
      setIsLoadingMedia(false);
    }
  };

  const handleSubmitPost = async () => {
    if (caption.trim().length < 8) {
      Alert.alert('Add more detail', 'Caption must be at least 8 characters.');
      return;
    }

    try {
      await createPost({
        type,
        caption: caption.trim(),
        locationName: locationName.trim() || undefined,
        latitude: campusLatitude ?? undefined,
        longitude: campusLongitude ?? undefined,
        city: userCity || undefined,
        state: userState || undefined,
        priceLabel: priceLabel.trim() || undefined,
        tags: [type],
        media: mediaUrls,
      });

      setCaption('');
      setPriceLabel('');
      setMediaUrls([]);
      Alert.alert('Post published', 'Your post is now live on the campus feed.');
      router.replace('/(tabs)/explore');
    } catch {
      Alert.alert('Could not publish', 'Please check your connection and try again.');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 150, gap: 18 }}>
        <View style={{ marginTop: 10 }}>
          <Text style={{ color: theme.text, fontSize: 34, fontFamily: 'Montserrat_700Bold' }}>Create post</Text>
          <Text style={{ color: theme.textMuted, marginTop: 8, fontFamily: 'Inter_400Regular' }}>Share reviews, listings, alerts, photos, videos, or general campus posts.</Text>
        </View>

        <SectionHeader title="Post type" subtitle="Choose the format that matches your contribution." />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {postTypes.map((label) => (
            <Pressable key={label} onPress={() => setType(label)}>
              <BadgeChip label={label} active={type === label} />
            </Pressable>
          ))}
        </View>

        <GlassCard>
          <View style={{ padding: 16, gap: 12 }}>
            <Text style={{ color: theme.text, fontFamily: 'Montserrat_600SemiBold', fontSize: 16 }}>Caption / review</Text>
            <TextInput
              placeholder="Tell students exactly what they should know..."
              placeholderTextColor={theme.textMuted}
              multiline
              value={caption}
              onChangeText={setCaption}
              style={{ minHeight: 120, color: theme.text, fontFamily: 'Inter_400Regular', fontSize: 15, textAlignVertical: 'top' }}
            />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', fontSize: 12 }}>Minimum 8 characters</Text>
              <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', fontSize: 12 }}>{caption.length}/1000</Text>
            </View>
          </View>
        </GlassCard>

        <SectionHeader title="Media" subtitle="Drag, drop, or capture on the spot." />
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <MediaTile icon="camera-outline" label="Camera" theme={theme} disabled={isLoadingMedia} onPress={() => handlePickImage('camera')} />
          <MediaTile icon="cloud-upload-outline" label="Upload" theme={theme} disabled={isLoadingMedia} onPress={() => handlePickImage('library')} />
          <MediaTile icon="image-outline" label="Gallery" theme={theme} disabled={isLoadingMedia} onPress={() => handlePickImage('library')} />
        </View>
        {mediaUrls.length > 0 ? (
          <Text style={{ color: theme.textMuted, fontFamily: 'Inter_500Medium', fontSize: 12 }}>
            {mediaUrls.length} media item(s) attached
          </Text>
        ) : null}

        <SectionHeader title="Tag location" subtitle="Add GPS so others can discover it nearby." />
        <GlassCard>
          <View style={{ padding: 16, gap: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ width: 42, height: 42, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.accentSoft }}>
                <Ionicons name="navigate-outline" size={20} color={theme.accent} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: theme.text, fontFamily: 'Montserrat_600SemiBold', fontSize: 15 }}>Auto GPS pin enabled</Text>
                <Text style={{ color: theme.textMuted, marginTop: 4, fontFamily: 'Inter_400Regular' }}>Current campus and nearby landmark detected.</Text>
              </View>
            </View>

            <TextInput
              placeholder="Location label (e.g., Main Library)"
              placeholderTextColor={theme.textMuted}
              value={locationName}
              onChangeText={setLocationName}
              style={{
                color: theme.text,
                borderWidth: 1,
                borderColor: theme.border,
                borderRadius: 14,
                paddingHorizontal: 12,
                height: 44,
                fontFamily: 'Inter_400Regular',
              }}
            />

            <TextInput
              placeholder="Optional price/rent label"
              placeholderTextColor={theme.textMuted}
              value={priceLabel}
              onChangeText={setPriceLabel}
              style={{
                color: theme.text,
                borderWidth: 1,
                borderColor: theme.border,
                borderRadius: 14,
                paddingHorizontal: 12,
                height: 44,
                fontFamily: 'Inter_400Regular',
              }}
            />
          </View>
        </GlassCard>

        <SectionHeader title="AI caption suggestions" subtitle="Use a smart prompt when you need a starting point." />
        <View style={{ gap: 10 }}>
          {suggestionChips.map((suggestion) => (
            <Pressable
              key={suggestion}
              onPress={() => setCaption((prev) => (prev ? `${prev}\n\n${suggestion}` : suggestion))}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: 18, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border }}
            >
              <Ionicons name="sparkles-outline" size={16} color={theme.accent} />
              <Text style={{ color: theme.text, fontFamily: 'Inter_400Regular', flex: 1, lineHeight: 20 }}>{suggestion}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      <View style={{ position: 'absolute', left: 20, right: 20, bottom: 88 }}>
        {isPending ? (
          <View style={{ height: 52, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border }}>
            <ActivityIndicator color={theme.accent} />
          </View>
        ) : (
          <GradientButton title="Submit post" onPress={handleSubmitPost} />
        )}
      </View>
    </View>
  );
}

function MediaTile({ icon, label, theme, disabled, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; theme: ReturnType<typeof getTheme>; disabled?: boolean; onPress: () => void }) {
  return (
    <Pressable disabled={disabled} onPress={onPress} style={{ flex: 1, minHeight: 104, borderRadius: 22, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.surface, alignItems: 'center', justifyContent: 'center', gap: 10, opacity: disabled ? 0.5 : 1 }}>
      <Ionicons name={icon} size={22} color={theme.accent} />
      <Text style={{ color: theme.text, fontFamily: 'Inter_600SemiBold' }}>{label}</Text>
    </Pressable>
  );
}

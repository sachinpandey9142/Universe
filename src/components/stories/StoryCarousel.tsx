import React, { useState } from 'react';
import { ScrollView, View, Text, Pressable, StyleSheet, Alert } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';
import { useStories, useCreateStory } from '@/hooks/useStories';
import { StoryViewer } from './StoryViewer';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

export function StoryCarousel() {
  const theme = getTheme(useAppStore((state) => state.theme));
  const { data: storyGroups, isLoading } = useStories();
  const { mutateAsync: createStory, isPending: isCreatingStory } = useCreateStory();
  const [activeGroupIndex, setActiveGroupIndex] = useState<number | null>(null);

  if (isLoading || !storyGroups) return null;

  const handlePressStory = (index: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setActiveGroupIndex(index);
  };

  const handleCreateStory = async () => {
    try {
      await createStory({
        mediaUrl: `https://picsum.photos/seed/${Date.now()}/1080/1920`,
        mediaType: 'image',
        caption: 'Live from campus',
        type: 'moment',
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      Alert.alert('Could not create story', 'Please try again in a moment.');
    }
  };

  return (
    <View style={{ marginVertical: 12 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 14 }}>
        {/* Add Story Button */}
        <View style={{ alignItems: 'center', gap: 6 }}>
          <Pressable style={[styles.addStoryBtn, { opacity: isCreatingStory ? 0.6 : 1 }]} disabled={isCreatingStory} onPress={handleCreateStory}>
            <LinearGradient colors={[theme.accent, '#8B5CF6']} style={styles.addStoryGradient}>
              <Ionicons name="add" size={24} color="#fff" />
            </LinearGradient>
          </Pressable>
          <Text style={{ color: theme.text, fontSize: 11, fontFamily: 'Inter_500Medium' }}>Add Story</Text>
        </View>

        {/* Stories from others */}
        {storyGroups.map((group: any, index: number) => {
          const author = group.author;
          // Just taking the latest story cover
          const coverStory = group.stories[0];
          const hasUnseen = true; // Logic to check if user ID is in views array

          return (
            <View key={group._id} style={{ alignItems: 'center', gap: 6 }}>
              <Pressable onPress={() => handlePressStory(index)}>
                <View style={[styles.ring, { borderColor: hasUnseen ? theme.accent : theme.border }]}>
                  <Image source={{ uri: author.avatarUrl || 'https://via.placeholder.com/150' }} style={styles.avatar} />
                </View>
              </Pressable>
              <Text style={{ color: theme.text, fontSize: 11, fontFamily: 'Inter_500Medium' }} numberOfLines={1}>
                {author.username}
              </Text>
            </View>
          );
        })}
      </ScrollView>

      {activeGroupIndex !== null && (
        <StoryViewer
          storyGroups={storyGroups}
          initialGroupIndex={activeGroupIndex}
          onClose={() => setActiveGroupIndex(null)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  addStoryBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addStoryGradient: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
  },
});

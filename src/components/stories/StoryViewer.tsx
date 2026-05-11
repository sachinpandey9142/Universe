import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions, Pressable, TextInput, KeyboardAvoidingView, Platform, Modal } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';
import { useReactToStory, useViewStory } from '@/hooks/useStories';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withLinear, Easing, runOnJS } from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');
const STORY_DURATION = 5000;

interface StoryViewerProps {
  storyGroups: any[];
  initialGroupIndex: number;
  onClose: () => void;
}

export function StoryViewer({ storyGroups, initialGroupIndex, onClose }: StoryViewerProps) {
  const theme = getTheme(useAppStore((state) => state.theme));
  const [groupIndex, setGroupIndex] = useState(initialGroupIndex);
  const [storyIndex, setStoryIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [replyText, setReplyText] = useState('');

  const progress = useSharedValue(0);
  const { mutate: viewStory } = useViewStory();
  const { mutate: reactStory } = useReactToStory();

  const currentGroup = storyGroups[groupIndex];
  const currentStory = currentGroup?.stories[storyIndex];

  useEffect(() => {
    if (currentStory) {
      viewStory(currentStory._id);
    }
  }, [currentStory]);

  useEffect(() => {
    if (!isPaused) {
      progress.value = 0;
      progress.value = withTiming(1, { duration: STORY_DURATION, easing: Easing.linear }, (finished) => {
        if (finished) {
          runOnJS(goToNextStory)();
        }
      });
    }
    return () => {
      progress.value = progress.value; // pause
    };
  }, [storyIndex, groupIndex, isPaused]);

  const goToNextStory = () => {
    if (storyIndex < currentGroup.stories.length - 1) {
      setStoryIndex(storyIndex + 1);
    } else if (groupIndex < storyGroups.length - 1) {
      setGroupIndex(groupIndex + 1);
      setStoryIndex(0);
    } else {
      onClose();
    }
  };

  const goToPrevStory = () => {
    if (storyIndex > 0) {
      setStoryIndex(storyIndex - 1);
    } else if (groupIndex > 0) {
      setGroupIndex(groupIndex - 1);
      setStoryIndex(storyGroups[groupIndex - 1].stories.length - 1);
    }
  };

  const handlePress = (e: any) => {
    const x = e.nativeEvent.locationX;
    if (x < width / 3) {
      goToPrevStory();
    } else {
      goToNextStory();
    }
  };

  const handleReaction = (emoji: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    reactStory({ storyId: currentStory._id, emoji });
    // Animate emoji floating up (simplified here)
  };

  if (!currentGroup) return null;

  return (
    <Modal visible animationType="fade" transparent statusBarTranslucent>
      <View style={styles.container}>
        <Image source={{ uri: currentStory.mediaUrl }} style={styles.media} contentFit="cover" />

        {/* Top Gradient */}
        <BlurView intensity={20} tint="dark" style={styles.header}>
          {/* Progress Bars */}
          <View style={styles.progressContainer}>
            {currentGroup.stories.map((_: any, idx: number) => (
              <ProgressBar key={idx} index={idx} currentIndex={storyIndex} progress={progress} />
            ))}
          </View>

          {/* User Info */}
          <View style={styles.userInfo}>
            <Image source={{ uri: currentGroup.author.avatarUrl || 'https://via.placeholder.com/150' }} style={styles.avatar} />
            <Text style={styles.username}>{currentGroup.author.username}</Text>
            <Text style={styles.time}>{new Date(currentStory.createdAt).getHours()}h</Text>
            <Pressable style={styles.closeBtn} onPress={onClose}>
              <Ionicons name="close" size={28} color="#fff" />
            </Pressable>
          </View>
        </BlurView>

        {/* Tap areas */}
        <View style={styles.tapAreas}>
          <Pressable
            style={{ flex: 1 }}
            onPress={handlePress}
            onLongPress={() => setIsPaused(true)}
            onPressOut={() => setIsPaused(false)}
          />
        </View>

        {/* Bottom Interaction */}
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.footer}>
          {currentStory.caption && (
            <Text style={styles.caption}>{currentStory.caption}</Text>
          )}
          <View style={styles.interactionRow}>
            <TextInput
              style={styles.replyInput}
              placeholder="Reply to story..."
              placeholderTextColor="rgba(255,255,255,0.6)"
              value={replyText}
              onChangeText={setReplyText}
              onFocus={() => setIsPaused(true)}
              onBlur={() => setIsPaused(false)}
            />
            <Pressable onPress={() => handleReaction('🔥')} style={styles.reactionBtn}>
              <Text style={{ fontSize: 24 }}>🔥</Text>
            </Pressable>
            <Pressable onPress={() => handleReaction('😂')} style={styles.reactionBtn}>
              <Text style={{ fontSize: 24 }}>😂</Text>
            </Pressable>
            <Pressable onPress={() => handleReaction('❤️')} style={styles.reactionBtn}>
              <Text style={{ fontSize: 24 }}>❤️</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

function ProgressBar({ index, currentIndex, progress }: { index: number; currentIndex: number; progress: any }) {
  const animatedStyle = useAnimatedStyle(() => {
    return {
      width: index === currentIndex ? `${progress.value * 100}%` : index < currentIndex ? '100%' : '0%',
    };
  });

  return (
    <View style={styles.progressBarBg}>
      <Animated.View style={[styles.progressBarFill, animatedStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  media: { ...StyleSheet.absoluteFillObject },
  header: { paddingTop: Platform.OS === 'ios' ? 50 : 30, paddingHorizontal: 10, paddingBottom: 10 },
  progressContainer: { flexDirection: 'row', gap: 4, marginBottom: 12 },
  progressBarBg: { flex: 1, height: 3, backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: 2, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: '#fff' },
  userInfo: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: { width: 32, height: 32, borderRadius: 16 },
  username: { color: '#fff', fontFamily: 'Montserrat_600SemiBold', fontSize: 14 },
  time: { color: 'rgba(255,255,255,0.6)', fontFamily: 'Inter_400Regular', fontSize: 12 },
  closeBtn: { marginLeft: 'auto', padding: 4 },
  tapAreas: { ...StyleSheet.absoluteFillObject, top: 100, bottom: 100, zIndex: 1 },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 16, zIndex: 10 },
  caption: { color: '#fff', fontFamily: 'Inter_500Medium', fontSize: 15, marginBottom: 16, textShadowColor: 'rgba(0,0,0,0.5)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 },
  interactionRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  replyInput: { flex: 1, height: 44, borderRadius: 22, borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)', paddingHorizontal: 16, color: '#fff', fontFamily: 'Inter_400Regular' },
  reactionBtn: { padding: 4 },
});

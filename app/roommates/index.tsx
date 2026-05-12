import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Dimensions, ActivityIndicator, Alert } from 'react-native';
import { Image } from 'expo-image';
import { Stack } from 'expo-router';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';
import { api } from '@/utils/api';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, runOnJS, interpolate } from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';

const { width, height } = Dimensions.get('window');
const SWIPE_THRESHOLD = width * 0.3;

export default function RoommatesScreen() {
  const theme = getTheme(useAppStore((state) => state.theme));
  const [currentIndex, setCurrentIndex] = useState(0);

  const { data: profiles, isLoading } = useQuery({
    queryKey: ['potential-roommates'],
    queryFn: async () => {
      const { data } = await api.get('/roommates');
      return data.data;
    },
  });

  const { mutate: swipe } = useMutation({
    mutationFn: async ({ targetUserId, action }: { targetUserId: string; action: 'right' | 'left' }) => {
      const { data } = await api.post('/roommates/swipe', { targetUserId, action });
      return data;
    },
    onSuccess: (data) => {
      if (data.match) {
        Alert.alert("It's a match!", 'You can now start a roommate conversation.');
      }
    }
  });

  if (isLoading) {
    return <ActivityIndicator style={{ flex: 1, backgroundColor: theme.background }} color={theme.accent} />;
  }

  const activeProfiles = profiles?.slice(currentIndex) || [];

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <Stack.Screen options={{ title: 'Find Roommates', headerShadowVisible: false, headerStyle: { backgroundColor: theme.background }, headerTintColor: theme.text }} />

      <View style={styles.container}>
        {activeProfiles.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="sad-outline" size={64} color={theme.textMuted} />
            <Text style={[styles.emptyText, { color: theme.textMuted }]}>No more potential roommates right now.</Text>
          </View>
        ) : (
          activeProfiles.map((profile: any, index: number) => {
            const isFirst = index === 0;
            return (
              <SwipeCard
                key={profile._id}
                profile={profile}
                isFirst={isFirst}
                onSwipe={(direction: 'right' | 'left') => {
                  swipe({ targetUserId: profile.userId._id, action: direction === 'right' ? 'right' : 'left' });
                  setCurrentIndex((prev) => prev + 1);
                }}
                theme={theme}
              />
            );
          }).reverse() // Reverse so the first element is on top
        )}
      </View>
    </View>
  );
}

function SwipeCard({ profile, isFirst, onSwipe, theme }: any) {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);

  const panGesture = Gesture.Pan()
    .enabled(isFirst)
    .onUpdate((event) => {
      translateX.value = event.translationX;
      translateY.value = event.translationY;
    })
    .onEnd((event) => {
      if (Math.abs(event.translationX) > SWIPE_THRESHOLD) {
        const direction = event.translationX > 0 ? 'right' : 'left';
        translateX.value = withSpring(Math.sign(event.translationX) * width * 1.5, { velocity: event.velocityX }, () => {
          runOnJS(onSwipe)(direction);
        });
        runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Medium);
      } else {
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
      }
    });

  const animatedStyle = useAnimatedStyle(() => {
    const rotate = interpolate(translateX.value, [-width / 2, 0, width / 2], [-15, 0, 15]);
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${rotate}deg` },
      ],
    };
  });

  return (
    <View style={StyleSheet.absoluteFillObject} pointerEvents="box-none">
      <GestureDetector gesture={panGesture}>
        <Animated.View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }, isFirst && animatedStyle]}>
          <Image source={{ uri: profile.userId.avatarUrl || 'https://via.placeholder.com/400' }} style={styles.image} contentFit="cover" />
          
          <View style={styles.infoOverlay}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
              <View>
                <Text style={styles.name}>{profile.userId.username}, {profile.userId.level}</Text>
                <Text style={styles.matchScore}>{profile.compatibilityScore}% Match</Text>
              </View>
            </View>

            <View style={styles.tagsContainer}>
              <View style={styles.tag}><Text style={styles.tagText}>{profile.sleepSchedule}</Text></View>
              <View style={styles.tag}><Text style={styles.tagText}>{profile.cleanliness}</Text></View>
              <View style={styles.tag}><Text style={styles.tagText}>{profile.smoking}</Text></View>
            </View>

            {profile.userId.bio && (
              <Text style={styles.bio} numberOfLines={2}>{profile.userId.bio}</Text>
            )}
          </View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  card: { flex: 1, borderRadius: 24, overflow: 'hidden', borderWidth: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 5 },
  image: { width: '100%', height: '100%' },
  infoOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 24, paddingTop: 40, backgroundColor: 'rgba(0,0,0,0.6)' },
  name: { color: '#fff', fontSize: 28, fontFamily: 'Montserrat_700Bold', textShadowColor: 'rgba(0,0,0,0.5)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 },
  matchScore: { color: '#10B981', fontSize: 16, fontFamily: 'Inter_600SemiBold', marginTop: 4 },
  tagsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  tag: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  tagText: { color: '#fff', fontSize: 12, fontFamily: 'Inter_500Medium', textTransform: 'capitalize' },
  bio: { color: 'rgba(255,255,255,0.8)', fontSize: 14, fontFamily: 'Inter_400Regular', marginTop: 12, lineHeight: 20 },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  emptyText: { fontSize: 16, fontFamily: 'Inter_500Medium' },
});

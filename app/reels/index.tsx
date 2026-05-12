import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Dimensions, FlatList, Modal, Pressable, ScrollView, Share, Text, TextInput, View } from 'react-native';
import { GestureHandlerRootView, TapGestureHandler, State as GestureState } from 'react-native-gesture-handler';
import Video from 'react-native-video';
import { Ionicons } from '@expo/vector-icons';
import { Stack, router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppStore } from '@/store/useAppStore';
import { getTheme, campusGradient } from '@/theme/tokens';
import { GlassCard } from '@/components/GlassCard';
import { BadgeChip } from '@/components/BadgeChip';
import {
  useCommentReel,
  useCreateReel,
  useFollowCreator,
  useLikeReel,
  useReelComments,
  useReelsFeed,
  useReportReel,
  useSaveReel,
  useShareReel,
  useViewReel,
} from '@/hooks/useReels';

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ReelsScreen() {
  const theme = getTheme(useAppStore((state) => state.theme));
  const user = useAppStore((state) => state.user);
  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } = useReelsFeed();
  const { mutate: viewReel } = useViewReel();
  const { mutate: likeReel } = useLikeReel();
  const { mutate: saveReel } = useSaveReel();
  const { mutate: shareReel } = useShareReel();
  const { mutate: followCreator } = useFollowCreator();
  const { mutate: reportReel } = useReportReel();
  const { mutateAsync: createReel, isPending: isCreatingReel } = useCreateReel();

  const reels = data?.pages.flatMap((page) => page.reels) ?? [];
  const [activeIndex, setActiveIndex] = useState(0);
  const [commentReelId, setCommentReelId] = useState<string | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);
  const [newReel, setNewReel] = useState({ videoUrl: '', thumbnail: '', caption: '', hashtags: '', type: 'daily-life', locationName: '' });
  const seenReels = useRef(new Set<string>());

  const activeReel = reels[activeIndex];
  const commentsQuery = useReelComments(commentReelId ?? undefined);
  const commentItems = commentsQuery.data?.pages.flatMap((page) => page.comments) ?? [];

  useEffect(() => {
    if (!activeReel || seenReels.current.has(activeReel.id)) return;
    seenReels.current.add(activeReel.id);
    viewReel({ reelId: activeReel.id, watchedMs: 8000, completed: false, source: 'feed' });
  }, [activeReel, viewReel]);

  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems?.[0]?.index !== undefined) {
      setActiveIndex(viewableItems[0].index);
    }
  });

  const createReelFromComposer = async () => {
    if (newReel.videoUrl.trim().length < 8) {
      Alert.alert('Add a video URL', 'Paste a hosted video URL or upload URL first.');
      return;
    }

    try {
      await createReel({
        videoUrl: newReel.videoUrl.trim(),
        thumbnail: newReel.thumbnail.trim() || undefined,
        caption: newReel.caption.trim(),
        hashtags: newReel.hashtags.split(',').map((item) => item.trim()).filter(Boolean),
        locationName: newReel.locationName.trim() || undefined,
        type: newReel.type,
      });
      setComposerOpen(false);
      setNewReel({ videoUrl: '', thumbnail: '', caption: '', hashtags: '', type: 'daily-life', locationName: '' });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error: any) {
      Alert.alert('Could not publish reel', error?.response?.data?.message ?? 'Please try again.');
    }
  };

  const handleDoubleTapLike = (reelId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    likeReel(reelId);
  };

  const openComments = (reelId: string) => {
    setCommentReelId(reelId);
  };

  const closeComments = () => setCommentReelId(null);

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color="#fff" />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: '#000' }}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={{ flex: 1, backgroundColor: '#000' }}>
        <FlatList
          data={reels}
          keyExtractor={(item) => item.id}
          pagingEnabled
          snapToInterval={SCREEN_HEIGHT}
          snapToAlignment="start"
          decelerationRate="fast"
          onEndReached={() => {
            if (hasNextPage && !isFetchingNextPage) fetchNextPage();
          }}
          onEndReachedThreshold={0.4}
          renderItem={({ item, index }) => (
            <View style={{ height: SCREEN_HEIGHT, width: SCREEN_WIDTH, backgroundColor: '#000' }}>
              <TapGestureHandler numberOfTaps={2} onHandlerStateChange={({ nativeEvent }) => nativeEvent.state === GestureState.ACTIVE && handleDoubleTapLike(item.id)}>
                <View style={{ flex: 1 }}>
                  <Video
                    source={{ uri: item.videoUrl }}
                    style={{ position: 'absolute', inset: 0, width: SCREEN_WIDTH, height: SCREEN_HEIGHT }}
                    resizeMode="cover"
                    paused={activeIndex !== index}
                    repeat
                    muted={false}
                    onError={() => undefined}
                  />

                  <LinearGradient colors={['rgba(0,0,0,0.12)', 'rgba(0,0,0,0.18)', 'rgba(0,0,0,0.72)']} style={{ position: 'absolute', inset: 0 }} />

                  <BlurView intensity={20} tint="dark" style={{ position: 'absolute', top: 0, left: 0, right: 0, paddingTop: 54, paddingHorizontal: 16, paddingBottom: 12 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                      <View>
                        <Text style={{ color: '#fff', fontFamily: 'Montserrat_700Bold', fontSize: 26 }}>Campus Reels</Text>
                        <Text style={{ color: 'rgba(255,255,255,0.7)', fontFamily: 'Inter_400Regular', marginTop: 2 }}>Swipe through daily campus life</Text>
                      </View>
                      <Pressable onPress={() => setComposerOpen(true)} style={{ width: 44, height: 44, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.14)' }}>
                        <Ionicons name="add" size={20} color="#fff" />
                      </Pressable>
                    </View>
                  </BlurView>

                  <View style={{ position: 'absolute', right: 12, bottom: 150, gap: 16, alignItems: 'center' }}>
                    <ReelAction icon="heart" label={String(item.likes ?? 0)} onPress={() => handleDoubleTapLike(item.id)} />
                    <ReelAction icon="chatbubble" label={String(item.comments ?? 0)} onPress={() => openComments(item.id)} />
                    <ReelAction icon="bookmark" label={String(item.saves ?? 0)} onPress={() => saveReel(item.id)} />
                    <ReelAction icon="share-social" label={String(item.shares ?? 0)} onPress={async () => { await Share.share({ message: `${item.caption}\n${item.videoUrl}` }); shareReel({ reelId: item.id, platform: 'system' }); }} />
                    <ReelAction icon="person-add" label="Follow" onPress={() => item.creator?.id && followCreator(item.creator.id)} />
                  </View>

                  <View style={{ position: 'absolute', left: 16, right: 88, bottom: 26, gap: 12 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                      <View style={{ width: 44, height: 44, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.16)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' }}>
                        <Text style={{ color: '#fff', fontFamily: 'Montserrat_700Bold' }}>{(item.creator?.username ?? 'C')[0]?.toUpperCase()}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={{ color: '#fff', fontFamily: 'Montserrat_700Bold', fontSize: 18 }} numberOfLines={1}>
                          {item.creator?.username ?? 'Creator'}
                        </Text>
                        <Text style={{ color: 'rgba(255,255,255,0.72)', fontFamily: 'Inter_400Regular', fontSize: 12 }} numberOfLines={1}>
                          {item.locationName || 'Campus life'}
                        </Text>
                      </View>
                      <Pressable onPress={() => router.push(`/profile/${item.creator?.id ?? user?.id ?? ''}`)}>
                        <BadgeChip label="Profile" />
                      </Pressable>
                    </View>

                    <Text style={{ color: '#fff', fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20 }}>
                      {item.caption}
                    </Text>

                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                      {item.hashtags?.slice(0, 4).map((tag: string) => (
                        <BadgeChip key={tag} label={`#${tag}`} />
                      ))}
                    </View>
                  </View>
                </View>
              </TapGestureHandler>
            </View>
          )}
          viewabilityConfig={{ itemVisiblePercentThreshold: 80 }}
          onViewableItemsChanged={onViewableItemsChanged.current}
          showsVerticalScrollIndicator={false}
        />

        <Pressable onPress={() => router.replace('/pulse')} style={{ position: 'absolute', top: 58, left: 16, width: 42, height: 42, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="chevron-back" size={22} color="#fff" />
        </Pressable>
      </View>

      <Modal visible={Boolean(commentReelId)} transparent animationType="slide" onRequestClose={closeComments}>
        <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.55)' }}>
          <View style={{ backgroundColor: theme.background, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 16, maxHeight: '70%' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 18 }}>Comments</Text>
              <Pressable onPress={closeComments}><Ionicons name="close" size={22} color={theme.textMuted} /></Pressable>
            </View>

            <View style={{ gap: 10, maxHeight: 300 }}>
              {commentItems.length === 0 ? (
                <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular' }}>No comments yet. Be first.</Text>
              ) : commentItems.map((comment: any) => (
                <View key={comment.id} style={{ padding: 12, borderRadius: 16, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.surface, gap: 4 }}>
                  <Text style={{ color: theme.text, fontFamily: 'Inter_600SemiBold' }}>{comment.author?.username ?? 'Student'}</Text>
                  <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular' }}>{comment.body}</Text>
                </View>
              ))}
            </View>

            <CommentComposer reelId={commentReelId ?? ''} theme={theme} onSent={() => commentsQuery.refetch()} />
          </View>
        </View>
      </Modal>

      <Modal visible={composerOpen} transparent animationType="slide" onRequestClose={() => setComposerOpen(false)}>
        <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.55)' }}>
          <View style={{ backgroundColor: theme.background, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 16, gap: 10 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 18 }}>Create reel</Text>
              <Pressable onPress={() => setComposerOpen(false)}><Ionicons name="close" size={22} color={theme.textMuted} /></Pressable>
            </View>

            <ComposerField label="Video URL" value={newReel.videoUrl} onChange={(videoUrl) => setNewReel((prev) => ({ ...prev, videoUrl }))} theme={theme} />
            <ComposerField label="Thumbnail URL" value={newReel.thumbnail} onChange={(thumbnail) => setNewReel((prev) => ({ ...prev, thumbnail }))} theme={theme} />
            <ComposerField label="Caption" value={newReel.caption} onChange={(caption) => setNewReel((prev) => ({ ...prev, caption }))} theme={theme} multiline />
            <ComposerField label="Hashtags" value={newReel.hashtags} onChange={(hashtags) => setNewReel((prev) => ({ ...prev, hashtags }))} theme={theme} />
            <ComposerField label="Location" value={newReel.locationName} onChange={(locationName) => setNewReel((prev) => ({ ...prev, locationName }))} theme={theme} />

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 4 }}>
              {['hostel-tour', 'food-review', 'campus-meme', 'event-clip', 'nightlife', 'study-tip', 'roommate-story', 'hackathon', 'daily-life'].map((type) => (
                <Pressable key={type} onPress={() => setNewReel((prev) => ({ ...prev, type }))} style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: newReel.type === type ? theme.accent : theme.border, backgroundColor: newReel.type === type ? theme.accentSoft : theme.surface }}>
                  <Text style={{ color: newReel.type === type ? theme.accent : theme.text, fontFamily: 'Inter_500Medium', fontSize: 12 }}>{type}</Text>
                </Pressable>
              ))}
            </ScrollView>

            <Pressable onPress={createReelFromComposer} disabled={isCreatingReel} style={{ height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.accent }}>
              <LinearGradient colors={campusGradient} style={{ width: '100%', height: '100%', borderRadius: 16, alignItems: 'center', justifyContent: 'center', opacity: isCreatingReel ? 0.75 : 1 }}>
                <Text style={{ color: '#fff', fontFamily: 'Inter_600SemiBold' }}>{isCreatingReel ? 'Publishing...' : 'Publish reel'}</Text>
              </LinearGradient>
            </Pressable>
          </View>
        </View>
      </Modal>
    </GestureHandlerRootView>
  );
}

function ReelAction({ icon, label, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={{ alignItems: 'center', gap: 4 }}>
      <View style={{ width: 48, height: 48, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)' }}>
        <Ionicons name={icon} size={22} color="#fff" />
      </View>
      <Text style={{ color: '#fff', fontFamily: 'Inter_600SemiBold', fontSize: 11 }}>{label}</Text>
    </Pressable>
  );
}

function ComposerField({ label, value, onChange, theme, multiline }: { label: string; value: string; onChange: (value: string) => void; theme: ReturnType<typeof getTheme>; multiline?: boolean }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ color: theme.textMuted, fontFamily: 'Inter_500Medium', fontSize: 12 }}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        multiline={multiline}
        placeholder={label}
        placeholderTextColor={theme.textMuted}
        style={{ minHeight: multiline ? 88 : 44, borderWidth: 1, borderColor: theme.border, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 10, color: theme.text, textAlignVertical: multiline ? 'top' : 'center', backgroundColor: theme.surface }}
      />
    </View>
  );
}

function CommentComposer({ reelId, theme, onSent }: { reelId: string; theme: ReturnType<typeof getTheme>; onSent: () => void }) {
  const [text, setText] = useState('');
  const { mutateAsync, isPending } = useCommentReel();

  const send = async () => {
    if (!text.trim()) return;
    await mutateAsync({ reelId, body: text.trim() });
    setText('');
    onSent();
  };

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 }}>
      <TextInput
        value={text}
        onChangeText={setText}
        placeholder="Add a comment"
        placeholderTextColor={theme.textMuted}
        style={{ flex: 1, height: 44, borderRadius: 14, borderWidth: 1, borderColor: theme.border, paddingHorizontal: 12, color: theme.text, backgroundColor: theme.surface }}
      />
      <Pressable onPress={send} disabled={isPending} style={{ width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.accent }}>
        <Ionicons name="send" size={16} color="#fff" />
      </Pressable>
    </View>
  );
}

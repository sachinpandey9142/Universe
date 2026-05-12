import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, RefreshControl, ScrollView, Text, TextInput, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';
import {
  useCommunityDetail,
  useCommunityMessages,
  useJoinCommunity,
  useLeaveCommunity,
  useReactToCommunityMessage,
  useSendMessage,
} from '@/hooks/useCommunities';
import { useSocket } from '@/hooks/useSocket';

const emojiQuickReactions = ['🔥', '❤️', '😂'];

export default function CommunityRoomScreen() {
  const theme = getTheme(useAppStore((state) => state.theme));
  const params = useLocalSearchParams<{ id: string }>();
  const slugOrId = params.id;
  const [input, setInput] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [activeChannelSlug, setActiveChannelSlug] = useState('general');
  const { socket, isConnected } = useSocket();

  const { data: detailResponse, isLoading: isLoadingDetail, refetch: refetchDetail } = useCommunityDetail(slugOrId);
  const community = detailResponse?.community;
  const channels = community?.channels ?? [];
  const activeChannel = useMemo(() => channels.find((channel) => channel.slug === activeChannelSlug) ?? channels[0], [activeChannelSlug, channels]);

  const { data: messagesResponse, isLoading: isLoadingMessages, refetch: refetchMessages } = useCommunityMessages(slugOrId, activeChannel?.slug ?? activeChannelSlug);
  const { mutate: sendMessage, isPending: isSending } = useSendMessage();
  const { mutateAsync: joinCommunity, isPending: isJoining } = useJoinCommunity();
  const { mutateAsync: leaveCommunity, isPending: isLeaving } = useLeaveCommunity();
  const { mutate: reactToMessage } = useReactToCommunityMessage();

  const messages = messagesResponse?.pages.flatMap((page) => page.messages) ?? [];
  const membership = community?.membership ?? null;
  const isMember = membership?.requestStatus === 'approved';
  const needsApproval = membership?.requestStatus === 'pending';

  useEffect(() => {
    if (!socket || !community || !activeChannel) return;

    socket.emit('community:join', { communityId: community.id, channelId: activeChannel.id });

    const refreshMessages = () => {
      refetchMessages();
    };

    socket.on('community:message:new', refreshMessages);
    socket.on('community:message:reaction', refreshMessages);

    return () => {
      socket.off('community:message:new', refreshMessages);
      socket.off('community:message:reaction', refreshMessages);
      socket.emit('community:leave', { communityId: community.id, channelId: activeChannel.id });
    };
  }, [socket, community, activeChannel, refetchMessages]);

  useEffect(() => {
    if (activeChannelSlug !== activeChannel?.slug) {
      setActiveChannelSlug(activeChannel?.slug ?? activeChannelSlug);
    }
  }, [activeChannel, activeChannelSlug]);

  const handleJoin = async () => {
    try {
      await joinCommunity({ slugOrId });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await refetchDetail();
    } catch (error: any) {
      Alert.alert('Join failed', error?.response?.data?.message ?? 'Unable to join this community right now.');
    }
  };

  const handleLeave = async () => {
    try {
      await leaveCommunity(slugOrId);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      await refetchDetail();
    } catch (error: any) {
      Alert.alert('Leave failed', error?.response?.data?.message ?? 'Unable to leave this community right now.');
    }
  };

  const handleSend = () => {
    const content = input.trim();
    if (!content || !activeChannel) return;

    const attachment = attachmentUrl.trim();
    const attachments = attachment
      ? [{ url: attachment, type: inferAttachmentType(attachment) }]
      : undefined;

    sendMessage(
      {
        slugOrId,
        channelId: activeChannel.id,
        content,
        messageType: activeChannel.slug === 'announcements' ? 'announcement' : 'text',
        attachments,
        mentions: [],
      },
      {
        onSuccess: () => {
          setInput('');
          setAttachmentUrl('');
        },
      },
    );
  };

  if (isLoadingDetail || !community) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.background, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={theme.accent} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <Stack.Screen options={{ title: community.name, headerShadowVisible: false, headerStyle: { backgroundColor: theme.background }, headerTintColor: theme.text }} />

      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 140 }}
        refreshControl={<RefreshControl refreshing={isLoadingMessages} tintColor={theme.accent} onRefresh={() => void refetchMessages()} />}
        ListHeaderComponent={
          <View style={{ gap: 16, marginBottom: 8 }}>
            <View style={{ borderRadius: 28, overflow: 'hidden', backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border }}>
              <View style={{ height: 150, backgroundColor: theme.accentSoft }}>
                <View style={{ flex: 1, padding: 18, justifyContent: 'flex-end' }}>
                  <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 28 }}>{community.name}</Text>
                  <Text style={{ color: theme.textMuted, marginTop: 6, fontFamily: 'Inter_400Regular', lineHeight: 20 }}>{community.description}</Text>
                </View>
              </View>
              <View style={{ padding: 16, gap: 12 }}>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  <MetaPill icon="people" label={`${community.memberCount ?? 0} members`} theme={theme} />
                  <MetaPill icon="chatbubbles" label={`${community.messageCount ?? 0} messages`} theme={theme} />
                  <MetaPill icon="sparkles" label={community.category ?? 'campus'} theme={theme} />
                  <MetaPill icon="radio" label={isConnected ? 'live' : 'offline'} theme={theme} />
                </View>

                <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
                  {!isMember ? (
                    <Pressable onPress={handleJoin} disabled={isJoining} style={{ height: 44, paddingHorizontal: 16, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.accent }}>
                      <Text style={{ color: '#fff', fontFamily: 'Inter_600SemiBold' }}>{needsApproval ? 'Request to join' : 'Join community'}</Text>
                    </Pressable>
                  ) : (
                    <Pressable onPress={handleLeave} disabled={isLeaving} style={{ height: 44, paddingHorizontal: 16, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: theme.border }}>
                      <Text style={{ color: theme.text, fontFamily: 'Inter_600SemiBold' }}>{isLeaving ? 'Leaving...' : 'Leave community'}</Text>
                    </Pressable>
                  )}
                  <Pressable onPress={() => refetchDetail()} style={{ height: 44, paddingHorizontal: 16, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border }}>
                    <Text style={{ color: theme.text, fontFamily: 'Inter_600SemiBold' }}>Refresh</Text>
                  </Pressable>
                </View>

                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingTop: 4 }}>
                  {channels.map((channel) => (
                    <Pressable
                      key={channel.id}
                      onPress={() => setActiveChannelSlug(channel.slug)}
                      style={{ paddingHorizontal: 14, paddingVertical: 10, borderRadius: 999, borderWidth: 1, borderColor: activeChannel?.id === channel.id ? theme.accent : theme.border, backgroundColor: activeChannel?.id === channel.id ? theme.accentSoft : theme.surface }}
                    >
                      <Text style={{ color: activeChannel?.id === channel.id ? theme.accent : theme.text, fontFamily: 'Inter_500Medium' }}>#{channel.name}</Text>
                    </Pressable>
                  ))}
                </ScrollView>

                {community.rules?.length ? (
                  <View style={{ gap: 8, marginTop: 4 }}>
                    <Text style={{ color: theme.textMuted, fontFamily: 'Inter_600SemiBold' }}>Community rules</Text>
                    {community.rules.slice(0, 3).map((rule) => (
                      <Text key={rule} style={{ color: theme.text, fontFamily: 'Inter_400Regular', lineHeight: 20 }}>• {rule}</Text>
                    ))}
                  </View>
                ) : null}
              </View>
            </View>

            {activeChannel ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View>
                  <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 18 }}>#{activeChannel.name}</Text>
                  <Text style={{ color: theme.textMuted, marginTop: 2, fontFamily: 'Inter_400Regular' }}>Live discussion and announcements</Text>
                </View>
                <View style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, backgroundColor: theme.accentSoft }}>
                  <Text style={{ color: theme.accent, fontFamily: 'Inter_600SemiBold', fontSize: 12 }}>{activeChannel.type}</Text>
                </View>
              </View>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          isLoadingMessages ? (
            <ActivityIndicator color={theme.accent} style={{ marginTop: 20 }} />
          ) : (
            <View style={{ alignItems: 'center', marginTop: 24, gap: 8 }}>
              <Ionicons name="chatbubbles-outline" size={28} color={theme.textMuted} />
              <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular' }}>No messages in this channel yet</Text>
            </View>
          )
        }
        renderItem={({ item }) => {
          const isOwn = item.sender?.id === useAppStore.getState().user?.id;
          return (
            <View style={{ alignSelf: isOwn ? 'flex-end' : 'flex-start', maxWidth: '88%', gap: 8 }}>
              <View style={{ backgroundColor: isOwn ? theme.accent : theme.surface, borderRadius: 18, borderWidth: 1, borderColor: theme.border, padding: 12 }}>
                <Text style={{ color: isOwn ? '#fff' : theme.accent, fontFamily: 'Inter_700Bold', fontSize: 12 }}>
                  {item.sender?.username ?? 'Student'}
                </Text>
                <Text style={{ color: isOwn ? '#fff' : theme.text, marginTop: 6, fontFamily: 'Inter_400Regular', lineHeight: 20 }}>
                  {item.content}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {emojiQuickReactions.map((emoji) => (
                  <Pressable
                    key={emoji}
                    onPress={() => reactToMessage({ slugOrId, messageId: item.id, emoji })}
                    style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.surface }}
                  >
                    <Text style={{ fontSize: 12 }}>{emoji}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          );
        }}
      />

      <View style={{ borderTopWidth: 1, borderTopColor: theme.border, padding: 12, backgroundColor: theme.surface, gap: 10 }}>
        <TextInput
          value={attachmentUrl}
          onChangeText={setAttachmentUrl}
          placeholder="Attach media URL, image link, or file link"
          placeholderTextColor={theme.textMuted}
          editable={isMember}
          autoCapitalize="none"
          style={{ minHeight: 42, borderRadius: 14, borderWidth: 1, borderColor: theme.border, paddingHorizontal: 12, color: theme.text, backgroundColor: theme.background, fontFamily: 'Inter_400Regular' }}
        />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder={isMember ? `Message #${activeChannel?.name ?? 'general'}` : 'Join the community to chat'}
            placeholderTextColor={theme.textMuted}
            editable={isMember}
            style={{ flex: 1, minHeight: 44, borderRadius: 14, borderWidth: 1, borderColor: theme.border, paddingHorizontal: 12, color: theme.text, backgroundColor: theme.background, fontFamily: 'Inter_400Regular' }}
          />
          <Pressable
            onPress={handleSend}
            disabled={!isMember || isSending || !activeChannel}
            style={{ width: 46, height: 46, borderRadius: 14, backgroundColor: !isMember ? theme.border : theme.accent, alignItems: 'center', justifyContent: 'center' }}
          >
            {isSending ? <ActivityIndicator color="#fff" /> : <Ionicons name="send" size={16} color="#fff" />}
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function MetaPill({ icon, label, theme }: { icon: keyof typeof Ionicons.glyphMap; label: string; theme: ReturnType<typeof getTheme> }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: theme.accentSoft }}>
      <Ionicons name={icon} size={14} color={theme.accent} />
      <Text style={{ color: theme.accent, fontFamily: 'Inter_600SemiBold', fontSize: 12 }}>{label}</Text>
    </View>
  );
}

function inferAttachmentType(url: string): 'image' | 'video' | 'file' | 'link' {
  const lower = url.toLowerCase();
  if (/\.(png|jpg|jpeg|gif|webp|heic|heif)$/i.test(lower)) return 'image';
  if (/\.(mp4|mov|m4v|webm)$/i.test(lower)) return 'video';
  if (/\.(pdf|doc|docx|ppt|pptx|xls|xlsx|zip|rar)$/i.test(lower)) return 'file';
  return 'link';
}

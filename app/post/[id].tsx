import { ScrollView, Text, TextInput, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { posts } from '@/data/mock';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';
import { BadgeChip } from '@/components/BadgeChip';
import type { PostCategory } from '@/data/mock';

const categoryColorMap: Record<PostCategory, 'purple' | 'green' | 'orange' | 'red' | 'blue' | 'cyan'> = {
  Discussion: 'purple',
  'Campus Life': 'green',
  Announcement: 'orange',
  Events: 'cyan',
  Help: 'red',
  Review: 'blue',
  Marketplace: 'cyan',
};

const comments = [
  { id: 'c1', author: 'Rohit Sharma', tag: 'CSE • 3rd Year', text: "I'm in! Let's build something awesome 🔥", likes: 12, avatarColor: '#EE5A24' },
  { id: 'c2', author: 'Kavya Nair', tag: 'IT • 2nd Year', text: "Can I join? I'm good with UI/UX!", likes: 8, avatarColor: '#10B981' },
  { id: 'c3', author: 'Devansh Singh', tag: 'CSE • 2nd Year', text: 'Count me in 💪', likes: 5, avatarColor: '#7C3AED' },
];

export default function PostDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = getTheme(useAppStore((state) => state.theme));
  const insets = useSafeAreaInsets();
  const post = posts.find((p) => p.id === id) || posts[0];

  return (
    <View style={{ flex: 1, backgroundColor: theme.background, paddingTop: insets.top }}>
      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12 }}>
        <Ionicons name="arrow-back" size={22} color={theme.text} onPress={() => router.back()} />
        <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 16 }}>Post</Text>
        <Ionicons name="ellipsis-horizontal" size={22} color={theme.textMuted} />
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
        {/* Post Header */}
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 12 }}>
          <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: theme.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: theme.accent, fontFamily: 'Montserrat_700Bold', fontSize: 13 }}>
              {post.author?.slice(0, 1)?.toUpperCase() || '?'}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={{ color: theme.text, fontFamily: 'Montserrat_600SemiBold', fontSize: 14 }}>{post.author}</Text>
              {post.official || post.verified ? <Ionicons name="checkmark-circle" size={14} color="#3B82F6" /> : null}
            </View>
            <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', fontSize: 11, marginTop: 1 }}>
              {post.university}{post.branch ? ` • ${post.branch}` : ''}{post.year ? ` • ${post.year}` : ''}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            {post.pinned ? (
              <View style={{ paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999, backgroundColor: 'rgba(0,207,255,0.12)', borderWidth: 1, borderColor: 'rgba(0,207,255,0.2)' }}>
                <Text style={{ color: theme.accent, fontFamily: 'Inter_600SemiBold', fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.5 }}>Pinned</Text>
              </View>
            ) : null}
            <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', fontSize: 11 }}>{post.timestamp}</Text>
          </View>
        </View>

        {/* Title */}
        {post.title ? (
          <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 18, marginBottom: 8, letterSpacing: -0.3 }}>{post.title}</Text>
        ) : null}

        {/* Body */}
        <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 22, marginBottom: 12 }}>{post.caption}</Text>

        {/* Category */}
        {post.category ? (
          <View style={{ marginBottom: 16 }}>
            <BadgeChip label={post.category} color={categoryColorMap[post.category as PostCategory] || 'cyan'} active />
          </View>
        ) : null}

        {/* Image Grid */}
        {post.media && post.media.length > 0 ? (
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
            {post.media.slice(0, 2).map((uri: string, i: number) => (
              <View key={i} style={{ flex: 1, height: 140, borderRadius: 16, overflow: 'hidden' }}>
                <Image source={{ uri }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
              </View>
            ))}
            {post.media.length === 0 ? (
              <View style={{ flex: 1, height: 140, borderRadius: 16, backgroundColor: 'rgba(0,207,255,0.06)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: theme.border }}>
                <Text style={{ color: theme.accent, fontFamily: 'Montserrat_700Bold', fontSize: 12, letterSpacing: 1, textTransform: 'uppercase', textAlign: 'center' }}>
                  CODE{'\n'}BUILD{'\n'}INNOVATE
                </Text>
              </View>
            ) : null}
          </View>
        ) : null}

        {/* Engagement Row */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 12, borderTopWidth: 1, borderTopColor: theme.border, borderBottomWidth: 1, borderBottomColor: theme.border, marginBottom: 12 }}>
          <Ionicons name="heart" size={20} color="#FF2D55" />
          <Ionicons name="chatbubble-outline" size={20} color={theme.textMuted} />
          <Ionicons name="share-social-outline" size={20} color={theme.textMuted} />
          <View style={{ flex: 1 }} />
          <Ionicons name="bookmark-outline" size={20} color={theme.textMuted} />
        </View>

        {/* Counts */}
        <View style={{ flexDirection: 'row', gap: 20, marginBottom: 16 }}>
          <Text style={{ color: theme.textMuted, fontFamily: 'Inter_500Medium', fontSize: 12 }}>{post.likes || 0} likes</Text>
          <Text style={{ color: theme.textMuted, fontFamily: 'Inter_500Medium', fontSize: 12 }}>{post.comments || 0} comments</Text>
          <Text style={{ color: theme.textMuted, fontFamily: 'Inter_500Medium', fontSize: 12 }}>{post.shares || 0} shares</Text>
        </View>

        {/* Comments Section */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 15 }}>Top Comments</Text>
          <Ionicons name="chevron-down" size={18} color={theme.textMuted} />
        </View>

        {comments.map((comment) => (
          <View key={comment.id} style={{ flexDirection: 'row', gap: 10, marginBottom: 16 }}>
            <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: comment.avatarColor, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: '#fff', fontFamily: 'Montserrat_700Bold', fontSize: 11 }}>{comment.author[0]}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={{ color: theme.text, fontFamily: 'Montserrat_600SemiBold', fontSize: 13 }}>{comment.author}</Text>
                <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', fontSize: 11 }}>{comment.tag}</Text>
              </View>
              <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', fontSize: 13, lineHeight: 18, marginTop: 2 }}>{comment.text}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 4 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                  <Ionicons name="heart-outline" size={14} color={theme.textMuted} />
                  <Text style={{ color: theme.textMuted, fontFamily: 'Inter_500Medium', fontSize: 11 }}>{comment.likes}</Text>
                </View>
                <Text style={{ color: theme.textMuted, fontFamily: 'Inter_600SemiBold', fontSize: 11 }}>Reply</Text>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Comment Input */}
      <View style={{ position: 'absolute', bottom: insets.bottom + 8, left: 16, right: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, backgroundColor: theme.surface, borderRadius: 16, borderWidth: 1, borderColor: theme.border }}>
          <TextInput placeholder="Write a comment…" placeholderTextColor={theme.textMuted} style={{ flex: 1, color: theme.text, fontFamily: 'Inter_400Regular', fontSize: 13 }} />
          <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: theme.accent, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="send" size={14} color="#000" />
          </View>
        </View>
      </View>
    </View>
  );
}

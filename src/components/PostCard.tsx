import { Pressable, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';
import { BadgeChip } from './BadgeChip';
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

const categoryIcons: Record<PostCategory, keyof typeof Ionicons.glyphMap> = {
  Discussion: 'chatbubbles-outline',
  'Campus Life': 'camera-outline',
  Announcement: 'megaphone-outline',
  Events: 'calendar-outline',
  Help: 'help-circle-outline',
  Review: 'star-outline',
  Marketplace: 'cart-outline',
};

export function PostCard({ post }: { post: any }) {
  const theme = getTheme(useAppStore((state) => state.theme));
  const isSocial = post.type === 'social' || post.category;

  const handlePress = () => {
    router.push(`/post/${post.id}`);
  };

  return (
    <Pressable onPress={handlePress}>
      <View style={{ borderRadius: theme.cardRadius, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, marginBottom: 14, padding: 16 }}>
        {/* Header */}
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 12 }}>
          <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: theme.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: theme.accent, fontFamily: 'Montserrat_700Bold', fontSize: 13 }}>
              {post.author?.slice(0, 1)?.toUpperCase() || '?'}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={{ color: theme.text, fontFamily: 'Montserrat_600SemiBold', fontSize: 14 }}>
                {post.author}
              </Text>
              {post.official || post.verified ? (
                <Ionicons name="checkmark-circle" size={14} color="#3B82F6" />
              ) : null}
            </View>
            <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', fontSize: 11, marginTop: 1 }}>
              {post.university}
              {post.branch ? ` • ${post.branch}` : ''}
              {post.year ? ` • ${post.year}` : ''}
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
          <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 16, marginBottom: 6, letterSpacing: -0.3 }}>
            {post.title}
          </Text>
        ) : null}

        {/* Body */}
        <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', fontSize: 13, lineHeight: 20, marginBottom: 10 }}>
          {post.caption}
        </Text>

        {/* Image */}
        {post.media && post.media.length > 0 ? (
          <View style={{ borderRadius: 16, overflow: 'hidden', marginBottom: 12, height: 180 }}>
            <Image source={{ uri: post.media[0] }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
          </View>
        ) : null}

        {/* Category badge */}
        {post.category ? (
          <View style={{ marginBottom: 12 }}>
            <BadgeChip
              label={post.category}
              color={categoryColorMap[post.category as PostCategory] || 'cyan'}
              active
            />
          </View>
        ) : null}

        {/* Tags */}
        {post.tags && post.tags.length > 0 && !post.category ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
            {post.tags.map((tag: string) => (
              <BadgeChip key={tag} label={tag} active={false} />
            ))}
          </View>
        ) : null}

        {/* Actions */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, paddingTop: 10, borderTopWidth: 1, borderTopColor: theme.border }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Ionicons name="heart" size={18} color="#FF2D55" />
            <Text style={{ color: theme.textMuted, fontFamily: 'Inter_600SemiBold', fontSize: 12 }}>{post.likes || 0}</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Ionicons name="chatbubble-outline" size={18} color={theme.textMuted} />
            <Text style={{ color: theme.textMuted, fontFamily: 'Inter_600SemiBold', fontSize: 12 }}>{post.comments || 0}</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Ionicons name="share-social-outline" size={18} color={theme.textMuted} />
            <Text style={{ color: theme.textMuted, fontFamily: 'Inter_600SemiBold', fontSize: 12 }}>{post.shares || 0}</Text>
          </View>
          <View style={{ flex: 1 }} />
          <Ionicons name="bookmark-outline" size={18} color={theme.textMuted} />
        </View>

        {/* Floating edit button for announcements */}
        {post.official ? (
          <View style={{ position: 'absolute', bottom: 56, right: 16, width: 32, height: 32, borderRadius: 16, backgroundColor: theme.accent, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="create-outline" size={14} color="#000" />
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

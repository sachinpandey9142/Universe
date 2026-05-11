import { ScrollView, Text, View, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';
import { AnimatedPressable } from './AnimatedPressable';
import { BadgeChip } from './BadgeChip';

export function PostCard({ post }: { post: any }) {
  const theme = getTheme(useAppStore((state) => state.theme));
  const [hyped, setHyped] = useState(false);
  const [hypeCount, setHypeCount] = useState<number>(post.hype ?? post.hypeCount ?? 0);

  // Normalize author: can be string (mock) or object (API)
  const authorName = typeof post.author === 'string' ? post.author : post.author?.username ?? 'Student';
  const authorInitial = authorName.slice(0, 1).toUpperCase();

  // Normalize media: can be string[] (mock) or mediaUrls (API)
  const mediaList: string[] = post.media ?? post.mediaUrls ?? [];

  // Normalize counts
  const commentCount = post.comments ?? post.commentCount ?? post.replies ?? 0;
  const saveCount = post.saveCount ?? 0;

  // Normalize type label
  const typeLabel = post.type ?? 'Post';

  // Normalize timestamp
  const timeLabel = post.timestamp ?? (post.createdAt ? new Date(post.createdAt).toLocaleDateString() : '');

  const handleHype = () => {
    setHyped((prev) => {
      const next = !prev;
      setHypeCount((c) => next ? c + 1 : c - 1);
      return next;
    });
  };

  return (
    <View style={{ borderRadius: 28, overflow: 'hidden', backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, marginBottom: 16 }}>
      {/* Header */}
      <View style={{ padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ width: 44, height: 44, borderRadius: 16, backgroundColor: theme.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: theme.accent, fontFamily: 'Montserrat_700Bold', fontSize: 18 }}>{authorInitial}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <Text style={{ color: theme.text, fontFamily: 'Montserrat_600SemiBold', fontSize: 15 }}>{authorName}</Text>
            {post.verifiedVisit || post.author?.level === 'Campus Guide' || post.author?.level === 'City Expert' ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: theme.success + '22', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 8, gap: 4 }}>
                <Ionicons name="checkmark-circle" size={12} color={theme.success} />
                <Text style={{ color: theme.success, fontFamily: 'Inter_600SemiBold', fontSize: 10 }}>Trusted</Text>
              </View>
            ) : null}
          </View>
          <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', fontSize: 12, marginTop: 4 }}>
            {typeLabel} · {timeLabel}
          </Text>
        </View>
        <Pressable style={{ padding: 8 }}>
          <Ionicons name="ellipsis-horizontal" size={18} color={theme.textMuted} />
        </Pressable>
      </View>

      {/* Media */}
      {mediaList.length > 0 && (
        <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} style={{ height: 260 }}>
          {mediaList.map((uri: string, index: number) => (
            <Image key={uri + index} source={{ uri }} style={{ width: 360, height: 260 }} contentFit="cover" />
          ))}
        </ScrollView>
      )}

      {/* Content */}
      <View style={{ padding: 16, gap: 12 }}>
        <Text style={{ color: theme.text, fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 21 }}>{post.caption}</Text>

        {post.tags && post.tags.length > 0 && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {post.tags.map((tag: string) => (
              <BadgeChip key={tag} label={tag} />
            ))}
          </View>
        )}

        {/* Metrics row */}
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {post.rating ? <Metric label="Rating" value={post.rating.toFixed(1)} accent={theme.warning} theme={theme} /> : null}
          {post.distanceLabel ? (
            <Metric label={post.nearbyLabel || 'Distance'} value={post.distanceLabel} accent={theme.accent} theme={theme} />
          ) : (post.distance ?? post.location) ? (
            <Metric label="Distance" value={post.distance ?? `${(post.distance ?? 0).toFixed(1)} km`} accent={theme.accent} theme={theme} />
          ) : null}
          {post.priceTag && <Metric label="Price" value={post.priceTag} accent={theme.success} theme={theme} />}
          {post.author?.credibilityScore ? <Metric label="Credibility" value={`${post.author.credibilityScore}%`} accent={theme.text} theme={theme} /> : null}
        </View>

        {/* Actions */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <AnimatedPressable onPress={handleHype}>
            <View style={{
              flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 10,
              borderRadius: 16, backgroundColor: hyped ? theme.accent : theme.accentSoft,
              borderWidth: 1, borderColor: theme.border
            }}>
              <Ionicons name="flame" size={15} color={hyped ? '#fff' : theme.accent} />
              <Text style={{ color: hyped ? '#fff' : theme.accent, fontFamily: 'Montserrat_700Bold' }}>{hypeCount}</Text>
              <Text style={{ color: hyped ? 'rgba(255,255,255,0.8)' : theme.textMuted, fontFamily: 'Inter_500Medium', fontSize: 12 }}>Hype</Text>
            </View>
          </AnimatedPressable>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <Action icon="chatbubble-outline" label={commentCount} color={theme.textMuted} />
            <Action icon="bookmark-outline" label={saveCount} color={theme.accent} />
            <Action icon="share-social-outline" label="Share" color={theme.textMuted} />
          </View>
        </View>
      </View>
    </View>
  );
}

function Metric({ label, value, accent, theme }: { label: string; value: string; accent: string; theme: ReturnType<typeof getTheme> }) {
  return (
    <View style={{ minWidth: 88, flexGrow: 1, padding: 12, borderRadius: 18, backgroundColor: theme.name === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(15,23,42,0.03)' }}>
      <Text style={{ color: accent, fontFamily: 'Montserrat_700Bold', fontSize: 13 }}>{value}</Text>
      <Text style={{ color: theme.textMuted, fontFamily: 'Inter_500Medium', fontSize: 11, marginTop: 4 }}>{label}</Text>
    </View>
  );
}

function Action({ icon, label, color }: { icon: keyof typeof Ionicons.glyphMap; label: number | string; color: string }) {
  return (
    <Pressable style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Ionicons name={icon} size={18} color={color} />
      <Text style={{ color, fontFamily: 'Inter_600SemiBold', fontSize: 12 }}>{label}</Text>
    </Pressable>
  );
}

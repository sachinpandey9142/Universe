import { ScrollView, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';
import { AnimatedPressable } from './AnimatedPressable';
import { BadgeChip } from './BadgeChip';

export function PostCard({ post }: { post: any }) {
  const theme = getTheme(useAppStore((state) => state.theme));

  return (
    <View style={{ borderRadius: 28, overflow: 'hidden', backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, marginBottom: 16 }}>
      <View style={{ padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ width: 44, height: 44, borderRadius: 16, backgroundColor: theme.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: theme.accent, fontFamily: 'Montserrat_700Bold' }}>{post.author.slice(0, 1)}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <Text style={{ color: theme.text, fontFamily: 'Montserrat_600SemiBold', fontSize: 15 }}>{post.author}</Text>
            <View style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999, backgroundColor: theme.accentSoft }}>
              <Text style={{ color: theme.accent, fontFamily: 'Inter_600SemiBold', fontSize: 11 }}>{post.university}</Text>
            </View>
            {post.verified ? <Ionicons name="checkmark-circle" size={16} color={theme.success} /> : null}
          </View>
          <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', fontSize: 12, marginTop: 4 }}>
            {post.type} · {post.timestamp}
          </Text>
        </View>
      </View>

      <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} style={{ height: 260 }}>
        {post.media.map((uri: string, index: number) => (
          <Image key={uri + index} source={{ uri }} style={{ width: 320, height: 260 }} contentFit="cover" />
        ))}
      </ScrollView>

      <View style={{ padding: 16, gap: 12 }}>
        <Text style={{ color: theme.text, fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 21 }}>{post.caption}</Text>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {post.tags.map((tag: string) => (
            <BadgeChip key={tag} label={tag} />
          ))}
        </View>

        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          <Metric label="Rating" value={post.rating ? post.rating.toFixed(1) : 'Alert'} accent={theme.warning} theme={theme} />
          <Metric label="Distance" value={post.distance} accent={theme.accent} theme={theme} />
          <Metric label="Price" value={post.priceTag} accent={theme.success} theme={theme} />
          <Metric label="Credibility" value={`${post.credibility}%`} accent={theme.text} theme={theme} />
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <HypeButton count={post.hype} theme={theme} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <Action icon="chatbubble-outline" label={post.comments} color={theme.textMuted} />
            <Action icon="bookmark-outline" label={post.saveCount} color={theme.accent} />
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

function HypeButton({ count, theme }: { count: number; theme: ReturnType<typeof getTheme> }) {
  return (
    <AnimatedPressable>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 16, backgroundColor: theme.accentSoft, borderWidth: 1, borderColor: theme.border }}>
        <Ionicons name="flame" size={15} color={theme.accent} />
        <Text style={{ color: theme.accent, fontFamily: 'Montserrat_700Bold' }}>{count}</Text>
        <Text style={{ color: theme.textMuted, fontFamily: 'Inter_500Medium', fontSize: 12 }}>Hype Meter</Text>
      </View>
    </AnimatedPressable>
  );
}

function Action({ icon, label, color }: { icon: keyof typeof Ionicons.glyphMap; label: number | string; color: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Ionicons name={icon} size={18} color={color} />
      <Text style={{ color, fontFamily: 'Inter_600SemiBold', fontSize: 12 }}>{label}</Text>
    </View>
  );
}

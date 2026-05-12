import { Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';
import { AnimatedPressable } from './AnimatedPressable';

export function TrendingCard({
  item,
  onPress,
}: {
  item: { name?: string; title?: string; type?: string; rating?: number; distance?: string; distanceLabel?: string; price?: string; priceLabel?: string; tag?: string; image?: string; media?: string[] };
  onPress?: () => void;
}) {
  const theme = getTheme(useAppStore((state) => state.theme));
  const title = item.name ?? item.title ?? 'Trending place';
  const image = item.image ?? item.media?.[0] ?? 'https://via.placeholder.com/400x240';
  const subtitle = item.type ?? 'Campus pick';
  const distance = item.distance ?? item.distanceLabel ?? 'Nearby';
  const price = item.price ?? item.priceLabel ?? '';
  const rating = item.rating ?? 0;
  const tag = item.tag ?? 'Live now';

  return (
    <AnimatedPressable onPress={onPress}>
      <View style={{ width: 220, borderRadius: 24, overflow: 'hidden', backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border }}>
        <Image source={{ uri: image }} style={{ width: '100%', height: 150 }} contentFit="cover" />
        <View style={{ padding: 14, gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flex: 1, paddingRight: 8 }}>
              <Text style={{ color: theme.text, fontFamily: 'Montserrat_600SemiBold', fontSize: 16 }} numberOfLines={1}>{title}</Text>
              <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', fontSize: 12, marginTop: 2 }}>{subtitle}</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Ionicons name="star" size={14} color="#FBBF24" />
              <Text style={{ color: theme.text, fontFamily: 'Inter_600SemiBold', fontSize: 13 }}>{rating.toFixed(1)}</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', fontSize: 12 }}>{distance}</Text>
            <Text style={{ color: theme.accent, fontFamily: 'Inter_600SemiBold', fontSize: 12 }}>{price}</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingTop: 2 }}>
            <View style={{ width: 8, height: 8, borderRadius: 8, backgroundColor: theme.success }} />
            <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', fontSize: 12 }}>{tag}</Text>
          </View>
        </View>
      </View>
    </AnimatedPressable>
  );
}

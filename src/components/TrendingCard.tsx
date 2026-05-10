import { Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';
import { AnimatedPressable } from './AnimatedPressable';

export function TrendingCard({ item }: { item: { name: string; type: string; rating: number; distance: string; price: string; tag: string; image: string } }) {
  const theme = getTheme(useAppStore((state) => state.theme));

  return (
    <AnimatedPressable>
      <View style={{ width: 220, borderRadius: 24, overflow: 'hidden', backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border }}>
        <Image source={{ uri: item.image }} style={{ width: '100%', height: 150 }} contentFit="cover" />
        <View style={{ padding: 14, gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flex: 1, paddingRight: 8 }}>
              <Text style={{ color: theme.text, fontFamily: 'Montserrat_600SemiBold', fontSize: 16 }} numberOfLines={1}>{item.name}</Text>
              <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', fontSize: 12, marginTop: 2 }}>{item.type}</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Ionicons name="star" size={14} color="#FBBF24" />
              <Text style={{ color: theme.text, fontFamily: 'Inter_600SemiBold', fontSize: 13 }}>{item.rating}</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', fontSize: 12 }}>{item.distance}</Text>
            <Text style={{ color: theme.accent, fontFamily: 'Inter_600SemiBold', fontSize: 12 }}>{item.price}</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingTop: 2 }}>
            <View style={{ width: 8, height: 8, borderRadius: 8, backgroundColor: theme.success }} />
            <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', fontSize: 12 }}>{item.tag}</Text>
          </View>
        </View>
      </View>
    </AnimatedPressable>
  );
}

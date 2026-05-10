import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { AnimatedPressable } from './AnimatedPressable';

const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
  hostels: 'bed-outline',
  food: 'restaurant-outline',
  rentals: 'home-outline',
  services: 'construct-outline',
  events: 'calendar-outline',
  shopping: 'bag-outline',
  transport: 'car-outline',
  gyms: 'barbell-outline',
  study: 'library-outline',
  health: 'medkit-outline',
};

export function CategoryCard({ label, subtitle, gradient, id }: { label: string; subtitle: string; gradient: [string, string]; id: string }) {
  const icon = icons[id] ?? 'sparkles-outline';

  return (
    <AnimatedPressable>
      <LinearGradient colors={gradient} style={{ flex: 1, minHeight: 112, borderRadius: 22, padding: 14, justifyContent: 'space-between' }}>
        <View style={{ width: 38, height: 38, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name={icon} size={20} color="#fff" />
        </View>
        <View>
          <Text style={{ color: '#fff', fontFamily: 'Montserrat_700Bold', fontSize: 15 }} numberOfLines={2}>
            {label}
          </Text>
          <Text style={{ color: 'rgba(255,255,255,0.82)', fontFamily: 'Inter_400Regular', marginTop: 4, fontSize: 12, lineHeight: 16 }} numberOfLines={2}>
            {subtitle}
          </Text>
        </View>
      </LinearGradient>
    </AnimatedPressable>
  );
}

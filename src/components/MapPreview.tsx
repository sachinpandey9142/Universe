import { Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';

const pins = [
  { top: '18%', left: '14%', label: 'Hostel', accent: '#4F46E5' },
  { top: '32%', left: '62%', label: 'Cafe', accent: '#F97316' },
  { top: '64%', left: '32%', label: 'Gym', accent: '#10B981' },
  { top: '54%', left: '76%', label: 'PG', accent: '#EC4899' },
];

export function MapPreview() {
  const theme = getTheme(useAppStore((state) => state.theme));

  return (
    <View style={{ height: 220, borderRadius: 28, overflow: 'hidden', borderWidth: 1, borderColor: theme.border, backgroundColor: theme.surface }}>
      <LinearGradient colors={theme.name === 'dark' ? ['#111827', '#0B0B0B'] : ['#E2E8F0', '#F8FAFC']} style={{ flex: 1 }}>
        <View style={{ position: 'absolute', inset: 0, opacity: 0.25 }}>
          {Array.from({ length: 6 }).map((_, row) => (
            <View key={`row-${row}`} style={{ flex: 1, borderBottomWidth: 1, borderColor: theme.border }} />
          ))}
        </View>
        <View style={{ position: 'absolute', inset: 18, borderRadius: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', overflow: 'hidden' }}>
          <LinearGradient colors={['rgba(79, 70, 229, 0.22)', 'rgba(0, 212, 255, 0.12)']} style={{ flex: 1 }} />
        </View>
        {pins.map((pin) => (
          <View key={pin.label} style={{ position: 'absolute', top: pin.top as any, left: pin.left as any, alignItems: 'center', gap: 6 }}>
            <View style={{ width: 26, height: 26, borderRadius: 26, backgroundColor: pin.accent, alignItems: 'center', justifyContent: 'center', shadowColor: pin.accent, shadowOpacity: 0.4, shadowRadius: 12, shadowOffset: { width: 0, height: 6 } }}>
              <Ionicons name="location" size={14} color="#fff" />
            </View>
            <View style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, backgroundColor: 'rgba(0,0,0,0.35)' }}>
              <Text style={{ color: '#fff', fontFamily: 'Inter_600SemiBold', fontSize: 11 }}>{pin.label}</Text>
            </View>
          </View>
        ))}
        <View style={{ position: 'absolute', left: 18, bottom: 18, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 18, backgroundColor: 'rgba(0,0,0,0.42)' }}>
          <Ionicons name="navigate-outline" size={16} color={theme.accent} />
          <Text style={{ color: '#fff', fontFamily: 'Inter_600SemiBold', fontSize: 12 }}>2.4 km from campus</Text>
        </View>
      </LinearGradient>
    </View>
  );
}

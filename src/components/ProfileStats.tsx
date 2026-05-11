import { View, Text, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';
import { LinearGradient } from 'expo-linear-gradient';
import { XPProgressRing } from './XPProgressRing';

export function ProfileStats({ user }: { user: any }) {
  const theme = getTheme(useAppStore((state) => state.theme));
  
  const stats = [
    { label: 'Contributions', value: user?.postsCount ?? 12, icon: 'create' },
    { label: 'Places Visited', value: user?.visitedCount ?? 8, icon: 'map' },
    { label: 'Reputation', value: `${user?.credibilityScore ?? 0}%`, icon: 'shield-checkmark' },
    { label: 'Helpful Votes', value: user?.helpfulCount ?? 45, icon: 'heart' },
  ];

  return (
    <View style={{ gap: 20 }}>
      {/* Level & XP */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, backgroundColor: theme.surface, padding: 16, borderRadius: 24, borderWidth: 1, borderColor: theme.border }}>
        <XPProgressRing size={80} progress={(user?.xp ?? 0) % 500 / 500} level={user?.level ?? 'Freshman'} xp={user?.xp ?? 0} />
        <View style={{ flex: 1 }}>
          <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 18 }}>{user?.level ?? 'Freshman'}</Text>
          <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', fontSize: 13, marginTop: 4 }}>
            {500 - ((user?.xp ?? 0) % 500)} XP to next level
          </Text>
          <View style={{ height: 6, backgroundColor: theme.border, borderRadius: 3, marginTop: 12, overflow: 'hidden' }}>
            <LinearGradient
              colors={[theme.accent, '#A78BFA']}
              style={{ width: `${((user?.xp ?? 0) % 500 / 500) * 100}%`, height: '100%' }}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            />
          </View>
        </View>
      </View>

      {/* Grid Stats */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {stats.map((stat, i) => (
          <View key={i} style={{ width: '48%', backgroundColor: theme.surface, padding: 16, borderRadius: 20, borderWidth: 1, borderColor: theme.border }}>
            <View style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: theme.accentSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
              <Ionicons name={stat.icon as any} size={16} color={theme.accent} />
            </View>
            <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 20 }}>{stat.value}</Text>
            <Text style={{ color: theme.textMuted, fontFamily: 'Inter_500Medium', fontSize: 13, marginTop: 4 }}>{stat.label}</Text>
          </View>
        ))}
      </View>

      {/* Contribution Heatmap (Mocked visual representation) */}
      <View style={{ backgroundColor: theme.surface, padding: 16, borderRadius: 24, borderWidth: 1, borderColor: theme.border }}>
        <Text style={{ color: theme.text, fontFamily: 'Montserrat_600SemiBold', fontSize: 15, marginBottom: 12 }}>Campus Activity</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={{ flexDirection: 'row', gap: 4 }}>
            {Array.from({ length: 12 }).map((_, colIndex) => (
              <View key={colIndex} style={{ gap: 4 }}>
                {Array.from({ length: 7 }).map((_, rowIndex) => {
                  const intensity = Math.random();
                  let color = theme.border; // empty
                  if (intensity > 0.8) color = theme.accent;
                  else if (intensity > 0.5) color = theme.accent + '88';
                  else if (intensity > 0.3) color = theme.accent + '44';
                  
                  return <View key={rowIndex} style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: color }} />;
                })}
              </View>
            ))}
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

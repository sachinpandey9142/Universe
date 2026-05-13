import { Tabs } from 'expo-router';
import { BlurView } from 'expo-blur';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';

const tabConfig: { name: string; title: string; icon: keyof typeof Ionicons.glyphMap; center?: boolean }[] = [
  { name: 'explore', title: 'Pulse', icon: 'pulse-outline' },
  { name: 'community', title: 'Community', icon: 'people-outline' },
  { name: 'add', title: '', icon: 'add-circle', center: true },
  { name: 'alerts', title: 'Alerts', icon: 'alert-circle-outline' },
  { name: 'profile', title: 'Profile', icon: 'person-outline' },
];

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const theme = getTheme(useAppStore((state) => state.theme));

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 74 + Math.max(insets.bottom, 0),
          borderTopWidth: 1,
          borderTopColor: theme.border,
          backgroundColor: 'transparent',
          elevation: 0,
          paddingBottom: Math.max(insets.bottom, 0),
        },
        tabBarBackground: () => (
          <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFill} />
        ),
      }}
    >
      {tabConfig.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            tabBarButton: (props) => <FloatingTabButton {...props} label={tab.title} icon={tab.icon} center={tab.center} accent={theme.accent} />,
          }}
        />
      ))}
    </Tabs>
  );
}

function FloatingTabButton({ accessibilityState, onPress, label, icon, center, accent }: any) {
  const selected = accessibilityState?.selected;

  if (center) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: 56, height: 56, borderRadius: 18, backgroundColor: accent, alignItems: 'center', justifyContent: 'center', shadowColor: accent, shadowOpacity: 0.35, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 8 }}>
          <Ionicons name="add" size={30} color="#000" />
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons
        name={icon as keyof typeof Ionicons.glyphMap}
        size={22}
        color={selected ? accent : 'rgba(255,255,255,0.4)'}
        style={selected ? { shadowColor: accent, shadowOpacity: 0.5, shadowRadius: 12, shadowOffset: { width: 0, height: 0 } } : undefined}
      />
      <Text style={{ marginTop: 4, fontSize: 10, color: selected ? accent : 'rgba(255,255,255,0.4)', fontFamily: 'Inter_600SemiBold', letterSpacing: 0.3 }}>{label}</Text>
    </TouchableOpacity>
  );
}

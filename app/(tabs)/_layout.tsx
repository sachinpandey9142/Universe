import { Tabs } from 'expo-router';
import { BlurView } from 'expo-blur';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';

const tabConfig = [
  { name: 'pulse', title: 'Pulse', icon: 'flash-outline' },
  { name: 'community', title: 'Community', icon: 'people-outline' },
  { name: 'add', title: 'Add Post', icon: 'add-circle-outline', center: true },
  { name: 'alerts', title: 'Alerts', icon: 'alert-circle-outline' },
  { name: 'profile', title: 'Profile', icon: 'person-outline' },
] as const;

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
          left: 18,
          right: 18,
          bottom: Math.max(insets.bottom, 12),
          height: 74,
          borderTopWidth: 0,
          backgroundColor: 'transparent',
          elevation: 0,
        },
        tabBarBackground: () => (
          <BlurView intensity={30} tint={theme.name === 'dark' ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
        ),
      }}
    >
      {tabConfig.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            tabBarButton: (props) => <FloatingTabButton {...props} label={tab.title} icon={tab.icon} center={(tab as any).center} accent={theme.accent} />,
          }}
        />
      ))}
    </Tabs>
  );
}

function FloatingTabButton({ accessibilityState, onPress, label, icon, center, accent }: any) {
  const selected = accessibilityState?.selected;
  const glowColor = selected ? accent : 'rgba(255,255,255,0.08)';

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: center ? 60 : 48,
          height: center ? 60 : 48,
          borderRadius: center ? 20 : 18,
          backgroundColor: selected ? 'rgba(255,255,255,0.10)' : 'transparent',
          borderWidth: 1,
          borderColor: selected ? glowColor : 'transparent',
          alignItems: 'center',
          justifyContent: 'center',
          shadowColor: glowColor,
          shadowOpacity: selected ? 0.3 : 0,
          shadowRadius: 18,
          shadowOffset: { width: 0, height: 10 },
        }}
      >
        <Ionicons name={icon} size={center ? 28 : 22} color={selected ? accent : 'rgba(255,255,255,0.55)'} />
      </View>
      <Text style={{ marginTop: 5, fontSize: 11, color: selected ? accent : 'rgba(255,255,255,0.55)', fontFamily: 'Inter_500Medium' }}>{label}</Text>
    </TouchableOpacity>
  );
}

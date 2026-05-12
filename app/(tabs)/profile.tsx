import { ScrollView, Switch, Text, View, ActivityIndicator, Pressable, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';
import { SectionHeader } from '@/components/SectionHeader';
import { BadgeChip } from '@/components/BadgeChip';
import { GlassCard } from '@/components/GlassCard';
import { useProfile, useProfileStats } from '@/hooks/useProfile';
import { useAuth } from '@/hooks/useAuth';
import { ProfileStats } from '@/components/ProfileStats';

export default function ProfileScreen() {
  const themeName = useAppStore((state) => state.theme);
  const theme = getTheme(themeName);
  const setTheme = useAppStore((state) => state.setTheme);
  const notificationsEnabled = useAppStore((state) => state.notificationsEnabled);
  const setNotificationsEnabled = useAppStore((state) => state.setNotificationsEnabled);
  const { logout, isLoggingOut } = useAuth();

  const { data: profile, isLoading: isProfileLoading, refetch: refetchProfile, isRefetching: isRefetchingProfile } = useProfile();
  const { data: stats, isLoading: isStatsLoading, refetch: refetchStats, isRefetching: isRefetchingStats } = useProfileStats();

  if (isProfileLoading || isStatsLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.background, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={theme.accent} size="large" />
      </View>
    );
  }

  const handleLogout = () => {
    logout(undefined as any, {
      onSuccess: () => {
        router.replace('/(auth)/login');
      },
    });
  };

  const handleRefresh = () => {
    refetchProfile();
    refetchStats();
  };

  return (
    <ScrollView
      refreshControl={<RefreshControl refreshing={isRefetchingProfile || isRefetchingStats} onRefresh={handleRefresh} tintColor={theme.accent} />}
      contentContainerStyle={{ padding: 20, paddingBottom: 120, paddingTop: 20, backgroundColor: theme.background, gap: 24 }}
    >
      <View style={{ alignItems: 'center', gap: 16 }}>
        <Pressable onPress={() => router.push('/search')} style={{ width: 110, height: 110, borderRadius: 36, backgroundColor: theme.accentSoft, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: theme.accent }}>
          <Text style={{ color: theme.accent, fontFamily: 'Montserrat_700Bold', fontSize: 36 }}>
            {profile?.username?.[0]?.toUpperCase() || 'A'}
          </Text>
        </Pressable>
        <View style={{ alignItems: 'center', gap: 6 }}>
          <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 30 }}>
            {profile?.username || 'User'}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <BadgeChip label={String(profile?.level || 'Freshman')} />
            {(profile?.credibility ?? 0) > 80 && (
              <BadgeChip label="Trusted contributor" active />
            )}
          </View>
        </View>
      </View>

      <ProfileStats user={profile} />

      <GlassCard>
        <View style={{ padding: 16, gap: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 18 }}>Profile settings</Text>
            <Pressable onPress={handleRefresh}>
              <Ionicons name="refresh-outline" size={20} color={theme.accent} />
            </Pressable>
          </View>
          <SettingRow
            label="Dark mode"
            value={themeName === 'dark'}
            onValueChange={() => setTheme(themeName === 'dark' ? 'light' : 'dark')}
            theme={theme}
          />
          <SettingRow label="Push notifications" value={notificationsEnabled} onValueChange={setNotificationsEnabled} theme={theme} />
          <Pressable onPress={() => router.push('/search')}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12 }}>
              <Text style={{ color: theme.text, fontFamily: 'Inter_600SemiBold', fontSize: 15 }}>Saved posts & activity</Text>
              <Ionicons name="chevron-forward" size={20} color={theme.textMuted} />
            </View>
          </Pressable>
          <Pressable onPress={handleLogout} disabled={isLoggingOut}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12 }}>
              <Text style={{ color: '#EF4444', fontFamily: 'Inter_600SemiBold', fontSize: 15 }}>
                {isLoggingOut ? 'Logging out...' : 'Logout'}
              </Text>
              <Ionicons name="log-out-outline" size={20} color="#EF4444" />
            </View>
          </Pressable>
        </View>
      </GlassCard>

      <SectionHeader title="Badges" subtitle="Achievements and recognition." />
      <View style={{ gap: 12 }}>
        {stats?.badges && stats.badges.length > 0 ? (
          stats.badges.map((badge: any, index: number) => (
            <View
              key={index}
              style={{
                padding: 16,
                borderRadius: 22,
                backgroundColor: theme.surface,
                borderWidth: 1,
                borderColor: theme.border,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <View style={{ width: 42, height: 42, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.accentSoft }}>
                <Text style={{ fontSize: 24 }}>{badge.icon || '⭐'}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: theme.text, fontFamily: 'Montserrat_600SemiBold', fontSize: 15 }}>
                  {badge.name}
                </Text>
              </View>
            </View>
          ))
        ) : (
          <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular' }}>No badges yet</Text>
        )}
      </View>

      <SectionHeader title="Achievements" subtitle="Unlocked milestones and progression." />
      <View style={{ gap: 12 }}>
        {stats?.achievements && stats.achievements.length > 0 ? (
          stats.achievements.map((achievement: any, index: number) => (
            <View
              key={index}
              style={{
                padding: 16,
                borderRadius: 22,
                backgroundColor: theme.surface,
                borderWidth: 1,
                borderColor: theme.border,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <View style={{ width: 42, height: 42, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.accentSoft }}>
                <Ionicons name="trophy" size={18} color={theme.accent} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: theme.text, fontFamily: 'Montserrat_600SemiBold', fontSize: 15 }}>
                  {achievement.title}
                </Text>
                <Text style={{ color: theme.textMuted, marginTop: 4, fontFamily: 'Inter_400Regular', lineHeight: 20 }}>
                  {achievement.description}
                </Text>
              </View>
            </View>
          ))
        ) : (
          <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular' }}>No achievements unlocked yet</Text>
        )}
      </View>
      </ScrollView>
  );
}

function SettingRow({
  label,
  value,
  onValueChange,
  editable,
  theme,
}: {
  label: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  editable?: boolean;
  theme: any;
}) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4 }}>
      <Text style={{ color: theme.text, fontFamily: 'Inter_600SemiBold', fontSize: 15 }}>{label}</Text>
      {editable ? (
        <Text style={{ color: theme.accent, fontFamily: 'Inter_600SemiBold' }}>Open</Text>
      ) : (
        <Switch
          value={value}
          onValueChange={onValueChange}
          trackColor={{ false: 'rgba(148,163,184,0.25)', true: theme.accentSoft }}
          thumbColor={theme.name === 'dark' ? '#fff' : '#f8fafc'}
        />
      )}
    </View>
  );
}

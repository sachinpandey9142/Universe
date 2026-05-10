import { ScrollView, Switch, Text, View, ActivityIndicator, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';
import { XPProgressRing } from '@/components/XPProgressRing';
import { SectionHeader } from '@/components/SectionHeader';
import { StatPill } from '@/components/StatPill';
import { BadgeChip } from '@/components/BadgeChip';
import { GlassCard } from '@/components/GlassCard';
import { useProfile, useProfileStats } from '@/hooks/useProfile';
import { useAuth } from '@/hooks/useAuth';

export default function ProfileScreen() {
  const themeName = useAppStore((state) => state.theme);
  const theme = getTheme(themeName);
  const setTheme = useAppStore((state) => state.setTheme);
  const { logout, isLoggingOut } = useAuth();

  const { data: profile, isLoading: isProfileLoading } = useProfile();
  const { data: stats, isLoading: isStatsLoading } = useProfileStats();

  if (isProfileLoading || isStatsLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.background, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={theme.accent} size="large" />
      </View>
    );
  }

  const handleLogout = () => {
    logout(undefined, {
      onSuccess: () => {
        router.replace('/(auth)/login');
      },
    });
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 120, backgroundColor: theme.background, gap: 18 }}>
      <View style={{ marginTop: 10, alignItems: 'center', gap: 16 }}>
        <View style={{ width: 104, height: 104, borderRadius: 36, backgroundColor: theme.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: theme.accent, fontFamily: 'Montserrat_700Bold', fontSize: 36 }}>
            {profile?.username?.[0]?.toUpperCase() || 'A'}
          </Text>
        </View>
        <View style={{ alignItems: 'center', gap: 6 }}>
          <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 30 }}>
            {profile?.username || 'User'}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <BadgeChip label={stats?.levelName || 'Freshman'} />
            <BadgeChip label="Trusted contributor" active />
          </View>
        </View>
      </View>

      <View style={{ alignItems: 'center' }}>
        <XPProgressRing />
        <Text style={{ color: theme.textMuted, marginTop: 10, fontFamily: 'Inter_400Regular' }}>
          {profile?.xp || 0} XP · {profile?.credibility || 0}% credibility
        </Text>
      </View>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <StatPill label="Posts" value={String(stats?.contributions?.posts || 0)} />
        <StatPill label="Reviews" value={String(stats?.contributions?.reviews || 0)} />
        <StatPill label="Comments" value={String(stats?.contributions?.comments || 0)} />
      </View>

      <GlassCard>
        <View style={{ padding: 16, gap: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 18 }}>Profile settings</Text>
            <Ionicons name="settings-outline" size={20} color={theme.accent} />
          </View>
          <SettingRow
            label="Dark mode"
            value={themeName === 'dark'}
            onValueChange={() => setTheme(themeName === 'dark' ? 'light' : 'dark')}
            theme={theme}
          />
          <SettingRow label="Push notifications" value={true} onValueChange={() => undefined} theme={theme} />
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
          stats.badges.map((badge, index) => (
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
          stats.achievements.map((achievement, index) => (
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
  theme: ReturnType<typeof getTheme>;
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
        <Ionicons name={icon} size={18} color={theme.accent} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: theme.text, fontFamily: 'Montserrat_600SemiBold', fontSize: 15 }}>{title}</Text>
        <Text style={{ color: theme.textMuted, marginTop: 4, fontFamily: 'Inter_400Regular' }}>{meta}</Text>
      </View>
    </View>
  );
}

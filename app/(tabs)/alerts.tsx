import { FlatList, Text, View, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';
import { SectionHeader } from '@/components/SectionHeader';
import { GlassCard } from '@/components/GlassCard';
import { BadgeChip } from '@/components/BadgeChip';
import { useAlerts } from '@/hooks/useAlerts';

export default function AlertsScreen() {
  const theme = getTheme(useAppStore((state) => state.theme));
  const { data: alertsData, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, refetch, isRefetching } = useAlerts();
  const alerts = alertsData?.pages.flatMap((page) => page.alerts) ?? [];

  return (
    <FlatList
      data={alerts}
      keyExtractor={(item, index) => `${item.id}-${index}`}
      contentContainerStyle={{ padding: 20, paddingBottom: 120, backgroundColor: theme.background, gap: 18 }}
      onRefresh={() => refetch()}
      refreshing={isRefetching}
      onEndReached={() => { if (hasNextPage && !isFetchingNextPage) fetchNextPage(); }}
      onEndReachedThreshold={0.5}
      ListHeaderComponent={
        <View style={{ gap: 18 }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', marginTop: 10 }}>
            <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 28, letterSpacing: -1 }}>uni</Text>
            <Text style={{ color: theme.accent, fontFamily: 'Montserrat_700Bold', fontSize: 28, letterSpacing: -1 }}>Verse</Text>
            <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', fontSize: 13, marginLeft: 8 }}>Alerts</Text>
          </View>
          <Text style={{ color: theme.textMuted, marginTop: 4, fontFamily: 'Inter_400Regular', fontSize: 14 }}>
            Emergency updates, scam warnings, weather, and campus announcements.
          </Text>
          <SectionHeader title="Priority feed" subtitle="Trust-based alerts from the community and campus admins." />
        </View>
      }
      renderItem={({ item }) => (
        <GlassCard>
          <View style={{ padding: 16, gap: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <BadgeChip label={item.type || item.severity || 'Info'} active={item.type === 'Critical' || item.severity === 'Critical'} />
              <Text style={{ color: theme.textMuted, fontFamily: 'Inter_500Medium', fontSize: 12 }}>
                {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : item.time || ''}
              </Text>
            </View>
            <Text style={{ color: theme.text, fontFamily: 'Montserrat_600SemiBold', fontSize: 16 }}>{item.title}</Text>
            <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', lineHeight: 20 }}>{item.body || item.description}</Text>
            {item.actor ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 }}>
                <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: theme.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontSize: 12, color: theme.accent }}>
                    {(item.actor.username || 'U')[0]?.toUpperCase()}
                  </Text>
                </View>
                <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', fontSize: 13 }}>{item.actor.username}</Text>
              </View>
            ) : null}
          </View>
        </GlassCard>
      )}
      ListEmptyComponent={
        isLoading ? (
          <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 40 }}>
            <ActivityIndicator color={theme.accent} size="large" />
          </View>
        ) : (
          <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 40 }}>
            <Text style={{ color: theme.textMuted, fontFamily: 'Inter_500Medium' }}>No alerts yet</Text>
          </View>
        )
      }
      ListFooterComponent={
        <>
          {isFetchingNextPage ? (
            <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 20 }}>
              <ActivityIndicator color={theme.accent} size="small" />
            </View>
          ) : null}
          <SectionHeader title="Emergency contacts" subtitle="One tap access to the people students usually need fast." />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            <ContactCard icon="call" label="Campus security" theme={theme} />
            <ContactCard icon="medical" label="Health center" theme={theme} />
            <ContactCard icon="car" label="Night transport" theme={theme} />
            <ContactCard icon="chatbubble-ellipses" label="Help desk" theme={theme} />
          </View>
        </>
      }
    />
  );
}

function ContactCard({ icon, label, theme }: { icon: keyof typeof Ionicons.glyphMap; label: string; theme: ReturnType<typeof getTheme> }) {
  return (
    <View style={{ width: '48%', padding: 16, borderRadius: 22, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, gap: 12 }}>
      <View style={{ width: 42, height: 42, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.accentSoft }}>
        <Ionicons name={icon} size={18} color={theme.accent} />
      </View>
      <Text style={{ color: theme.text, fontFamily: 'Montserrat_600SemiBold', fontSize: 14 }}>{label}</Text>
    </View>
  );
}

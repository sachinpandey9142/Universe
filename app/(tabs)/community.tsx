import { ScrollView, Text, View, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';
import { SectionHeader } from '@/components/SectionHeader';
import { BadgeChip } from '@/components/BadgeChip';
import { GlassCard } from '@/components/GlassCard';
import { useCommunities } from '@/hooks/useCommunities';

export default function CommunityScreen() {
  const theme = getTheme(useAppStore((state) => state.theme));
  const { data: communitiesData, isLoading } = useCommunities();

  const communities = communitiesData?.pages.flatMap((page) => page.communities) ?? [];

  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 120, backgroundColor: theme.background, gap: 18 }}>
      <View style={{ marginTop: 12 }}>
        <Text style={{ color: theme.text, fontSize: 34, fontFamily: 'Montserrat_700Bold' }}>Community</Text>
        <Text style={{ color: theme.textMuted, marginTop: 8, fontFamily: 'Inter_400Regular' }}>
          University spaces for questions, polls, events, and real-time discussions.
        </Text>
      </View>

      <SectionHeader title="Campus circles" subtitle="Join your university-first groups." />
      {isLoading ? (
        <View style={{ paddingVertical: 40, alignItems: 'center' }}>
          <ActivityIndicator color={theme.accent} size="large" />
        </View>
      ) : communities.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
          {communities.map((community) => (
            <GlassCard key={community.id} style={{ width: 260, minHeight: 160 }}>
              <View style={{ padding: 16, gap: 10 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 18 }}>
                    {community.name}
                  </Text>
                  <Ionicons name="people" size={18} color={theme.accent} />
                </View>
                <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', lineHeight: 20 }}>
                  {community.description || 'A community for campus discussions'}
                </Text>
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
                  <BadgeChip label={`${community.memberCount} members`} />
                </View>
              </View>
            </GlassCard>
          ))}
        </ScrollView>
      ) : (
        <View style={{ paddingVertical: 20, alignItems: 'center' }}>
          <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular' }}>No communities yet</Text>
        </View>
      )}

      <SectionHeader title="Live threads" subtitle="Questions, polls, lost and found, and event announcements." />
      <View style={{ gap: 12 }}>
        <ThreadCard title="Best budget PG near Gate 2?" meta="42 replies · 18 upvotes" icon="help-circle-outline" theme={theme} />
        <ThreadCard title="Voting: Which cafe has the best study vibe?" meta="Poll · 1.2k votes" icon="bar-chart-outline" theme={theme} />
        <ThreadCard title="Found a black backpack in the library" meta="Lost & found · verified by community" icon="bag-handle-outline" theme={theme} />
        <ThreadCard
          title="Freshers guidance: things you should know"
          meta="Pinned · university admins"
          icon="school-outline"
          theme={theme}
        />
      </View>

      <SectionHeader title="Real-time chat" subtitle="Group discussions with university-specific channels." />
      <View style={{ gap: 12 }}>
        <ChatBubble side="left" text="Anyone know if the hostel mess has changed timings?" theme={theme} />
        <ChatBubble side="right" text="Yes, dinner is now 7:30 to 9:45 PM." theme={theme} />
        <ChatBubble side="left" text="Perfect. Also looking for a reliable mechanic nearby." theme={theme} />
      </View>
    </ScrollView>
  );
}

function ThreadCard({
  title,
  meta,
  icon,
  theme,
}: {
  title: string;
  meta: string;
  icon: keyof typeof Ionicons.glyphMap;
  theme: ReturnType<typeof getTheme>;
}) {
  return (
    <View
      style={{
        padding: 16,
        borderRadius: 22,
        backgroundColor: theme.surface,
        borderWidth: 1,
        borderColor: theme.border,
        flexDirection: 'row',
        gap: 12,
      }}
    >
      <View style={{ width: 42, height: 42, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.accentSoft }}>
        <Ionicons name={icon} size={20} color={theme.accent} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: theme.text, fontFamily: 'Montserrat_600SemiBold', fontSize: 15, lineHeight: 20 }}>
          {title}
        </Text>
        <Text style={{ color: theme.textMuted, marginTop: 6, fontFamily: 'Inter_400Regular', fontSize: 12 }}>
          {meta}
        </Text>
      </View>
    </View>
  );
}

function ChatBubble({
  side,
  text,
  theme,
}: {
  side: 'left' | 'right';
  text: string;
  theme: ReturnType<typeof getTheme>;
}) {
  const active = side === 'right';
  return (
    <View
      style={{
        alignSelf: active ? 'flex-end' : 'flex-start',
        maxWidth: '82%',
        padding: 14,
        borderRadius: 18,
        backgroundColor: active ? theme.accent : theme.surface,
        borderWidth: 1,
        borderColor: theme.border,
      }}
    >
      <Text style={{ color: active ? '#fff' : theme.text, fontFamily: 'Inter_400Regular', lineHeight: 20 }}>
        {text}
      </Text>
    </View>
  );
}
        <ChatBubble side="left" text="Perfect. Also looking for a reliable mechanic nearby." theme={theme} />
      </View>
    </ScrollView>
  );
}

function ThreadCard({ title, meta, icon, theme }: { title: string; meta: string; icon: keyof typeof Ionicons.glyphMap; theme: ReturnType<typeof getTheme> }) {
  return (
    <View style={{ padding: 16, borderRadius: 22, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, flexDirection: 'row', gap: 12 }}>
      <View style={{ width: 42, height: 42, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.accentSoft }}>
        <Ionicons name={icon} size={20} color={theme.accent} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: theme.text, fontFamily: 'Montserrat_600SemiBold', fontSize: 15, lineHeight: 20 }}>{title}</Text>
        <Text style={{ color: theme.textMuted, marginTop: 6, fontFamily: 'Inter_400Regular', fontSize: 12 }}>{meta}</Text>
      </View>
    </View>
  );
}

function ChatBubble({ side, text, theme }: { side: 'left' | 'right'; text: string; theme: ReturnType<typeof getTheme> }) {
  const active = side === 'right';
  return (
    <View style={{ alignSelf: active ? 'flex-end' : 'flex-start', maxWidth: '82%', padding: 14, borderRadius: 18, backgroundColor: active ? theme.accent : theme.surface, borderWidth: 1, borderColor: theme.border }}>
      <Text style={{ color: active ? '#fff' : theme.text, fontFamily: 'Inter_400Regular', lineHeight: 20 }}>{text}</Text>
    </View>
  );
}

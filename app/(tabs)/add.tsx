import { ScrollView, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '@/store/useAppStore';
import { aiSuggestions } from '@/data/mock';
import { getTheme } from '@/theme/tokens';
import { SectionHeader } from '@/components/SectionHeader';
import { BadgeChip } from '@/components/BadgeChip';
import { GradientButton } from '@/components/GradientButton';
import { GlassCard } from '@/components/GlassCard';

export default function AddPostScreen() {
  const theme = getTheme(useAppStore((state) => state.theme));

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 150, gap: 18 }}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', marginTop: 10 }}>
          <Text style={{ color: theme.text, fontFamily: 'Montserrat_700Bold', fontSize: 28, letterSpacing: -1 }}>uni</Text>
          <Text style={{ color: theme.accent, fontFamily: 'Montserrat_700Bold', fontSize: 28, letterSpacing: -1 }}>Verse</Text>
          <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', fontSize: 13, marginLeft: 8 }}>Create Post</Text>
        </View>
        <Text style={{ color: theme.textMuted, marginTop: 4, fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20 }}>
          Share reviews, listings, alerts, photos, videos, or general campus posts.
        </Text>

        <SectionHeader title="Post type" subtitle="Choose the format that matches your contribution." />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {['Review', 'Listing', 'Alert', 'Event', 'Social'].map((label, index) => (
            <BadgeChip key={label} label={label} active={index === 0} />
          ))}
        </View>

        <GlassCard>
          <View style={{ padding: 16, gap: 12 }}>
            <Text style={{ color: theme.text, fontFamily: 'Montserrat_600SemiBold', fontSize: 16 }}>Caption / review</Text>
            <TextInput placeholder="Tell students exactly what they should know..." placeholderTextColor={theme.textMuted} multiline style={{ minHeight: 120, color: theme.text, fontFamily: 'Inter_400Regular', fontSize: 15, textAlignVertical: 'top' }} />
          </View>
        </GlassCard>

        <SectionHeader title="Media" subtitle="Drag, drop, or capture on the spot." />
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <MediaTile icon="camera-outline" label="Camera" theme={theme} />
          <MediaTile icon="cloud-upload-outline" label="Upload" theme={theme} />
          <MediaTile icon="receipt-outline" label="Receipt" theme={theme} />
        </View>

        <SectionHeader title="Tag location" subtitle="Add GPS so others can discover it nearby." />
        <GlassCard>
          <View style={{ padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ width: 42, height: 42, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.accentSoft }}>
              <Ionicons name="navigate-outline" size={20} color={theme.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: theme.text, fontFamily: 'Montserrat_600SemiBold', fontSize: 15 }}>Auto GPS pin enabled</Text>
              <Text style={{ color: theme.textMuted, marginTop: 4, fontFamily: 'Inter_400Regular' }}>Current campus and nearby landmark detected.</Text>
            </View>
          </View>
        </GlassCard>

        <SectionHeader title="AI caption suggestions" subtitle="Use a smart prompt when you need a starting point." />
        <View style={{ gap: 10 }}>
          {aiSuggestions.map((suggestion) => (
            <View key={suggestion} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: 18, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border }}>
              <Ionicons name="sparkles-outline" size={16} color={theme.accent} />
              <Text style={{ color: theme.text, fontFamily: 'Inter_400Regular', flex: 1, lineHeight: 20 }}>{suggestion}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={{ position: 'absolute', left: 20, right: 20, bottom: 88 }}>
        <GradientButton title="Submit post" onPress={() => undefined} />
      </View>
    </View>
  );
}

function MediaTile({ icon, label, theme }: { icon: keyof typeof Ionicons.glyphMap; label: string; theme: ReturnType<typeof getTheme> }) {
  return (
    <View style={{ flex: 1, minHeight: 104, borderRadius: 22, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.surface, alignItems: 'center', justifyContent: 'center', gap: 10 }}>
      <Ionicons name={icon} size={22} color={theme.accent} />
      <Text style={{ color: theme.text, fontFamily: 'Inter_600SemiBold' }}>{label}</Text>
    </View>
  );
}

import { TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';

export function SearchBar({ placeholder = 'Search hostels, food, or places nearby' }: { placeholder?: string }) {
  const theme = getTheme(useAppStore((state) => state.theme));

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, height: 56, borderRadius: 18, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, gap: 12 }}>
      <Ionicons name="search" size={18} color={theme.textMuted} />
      <TextInput placeholder={placeholder} placeholderTextColor={theme.textMuted} style={{ flex: 1, color: theme.text, fontFamily: 'Inter_400Regular', fontSize: 15 }} />
    </View>
  );
}

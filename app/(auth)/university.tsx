import { router } from 'expo-router';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { universities } from '@/data/mock';
import { useAppStore } from '@/store/useAppStore';
import { campusGradient, getTheme } from '@/theme/tokens';

export default function UniversityScreen() {
  const theme = getTheme(useAppStore((state) => state.theme));

  return (
    <View style={{ flex: 1, backgroundColor: theme.background, padding: 24, gap: 16 }}>
      <View style={{ marginTop: 48 }}>
        <Text style={{ color: theme.text, fontSize: 30, fontFamily: 'Montserrat_700Bold' }}>Select university</Text>
        <Text style={{ color: theme.textMuted, marginTop: 10, fontFamily: 'Inter_400Regular' }}>Pick your campus to unlock local communities and trusted discovery.</Text>
      </View>

      <View style={{ padding: 16, borderRadius: 20, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border }}>
        <TextInput placeholder="Search university" placeholderTextColor={theme.textMuted} style={{ color: theme.text, fontSize: 16, fontFamily: 'Inter_400Regular' }} />
      </View>

      <FlatList
        data={universities}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ gap: 12, paddingBottom: 16 }}
        renderItem={({ item, index }) => (
          <View style={{ padding: 16, borderRadius: 20, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View>
              <Text style={{ color: theme.text, fontFamily: 'Montserrat_600SemiBold', fontSize: 16 }}>{item.name}</Text>
              <Text style={{ color: theme.textMuted, marginTop: 4, fontFamily: 'Inter_400Regular' }}>{item.city}</Text>
            </View>
            <Pressable onPress={() => router.push('/(auth)/username')}>
              <LinearGradient colors={campusGradient} style={{ borderRadius: 14, paddingVertical: 10, paddingHorizontal: 16 }}>
                <Text style={{ color: '#fff', fontFamily: 'Inter_600SemiBold' }}>Choose</Text>
              </LinearGradient>
            </Pressable>
          </View>
        )}
      />
    </View>
  );
}

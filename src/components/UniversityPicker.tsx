import {
  View, Text, TextInput, Pressable, FlatList,
  ActivityIndicator, Animated, Easing, Keyboard,
} from 'react-native';
import { useState, useRef, useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';
import { useUniversitySearch, UniversitySuggestion } from '@/hooks/useUniversitySearch';

interface UniversityPickerProps {
  onSelect: (university: UniversitySuggestion) => void;
  placeholder?: string;
  initialValue?: string;
}

export function UniversityPicker({ onSelect, placeholder = 'Search your university...', initialValue = '' }: UniversityPickerProps) {
  const theme = getTheme(useAppStore((state) => state.theme));
  const [query, setQuery] = useState(initialValue);
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [selectedUni, setSelectedUni] = useState<UniversitySuggestion | null>(null);
  const dropdownAnim = useRef(new Animated.Value(0)).current;

  // Debounce — only search after 400ms of inactivity
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 400);
    return () => clearTimeout(timer);
  }, [query]);

  const { data, isFetching } = useUniversitySearch(debouncedQuery, isFocused && !selectedUni);

  const showDropdown = isFocused && !selectedUni && debouncedQuery.length >= 2;

  useEffect(() => {
    Animated.timing(dropdownAnim, {
      toValue: showDropdown ? 1 : 0,
      duration: 180,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  }, [showDropdown]);

  const handleSelect = (uni: UniversitySuggestion) => {
    // Normalize numeric fields in case API returns strings
    const normalized: UniversitySuggestion = {
      ...uni,
      latitude: Number((uni as any).latitude),
      longitude: Number((uni as any).longitude),
      shortName: uni.shortName ?? '',
    } as UniversitySuggestion;

    setSelectedUni(normalized);
    setQuery(normalized.name);
    // Dismiss keyboard and close dropdown smoothly
    Keyboard.dismiss();
    setIsFocused(false);
    onSelect(normalized);
  };

  const handleClear = () => {
    setSelectedUni(null);
    setQuery('');
    setDebouncedQuery('');
  };

  return (
    <View style={{ position: 'relative', zIndex: 100 }}>
      {/* Input field */}
      <View style={{
        flexDirection: 'row', alignItems: 'center', gap: 10,
        padding: 14, borderRadius: 20, backgroundColor: theme.surface,
        borderWidth: isFocused ? 1.5 : 1,
        borderColor: selectedUni ? theme.success : isFocused ? theme.accent : theme.border,
      }}>
        <Ionicons
          name={selectedUni ? 'school' : 'search-outline'}
          size={18}
          color={selectedUni ? theme.success : isFocused ? theme.accent : theme.textMuted}
        />
        <TextInput
          value={query}
          onChangeText={(text) => { setQuery(text); if (selectedUni) setSelectedUni(null); }}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholder}
          placeholderTextColor={theme.textMuted}
          style={{ flex: 1, color: theme.text, fontFamily: 'Inter_400Regular', fontSize: 15 }}
        />
        {isFetching && !selectedUni && (
          <ActivityIndicator size="small" color={theme.accent} />
        )}
        {selectedUni && (
          <Pressable onPress={handleClear}>
            <Ionicons name="close-circle" size={18} color={theme.textMuted} />
          </Pressable>
        )}
        {selectedUni && (
          <View style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, backgroundColor: theme.success + '22' }}>
            <Text style={{ color: theme.success, fontFamily: 'Inter_600SemiBold', fontSize: 11 }}>Selected</Text>
          </View>
        )}
      </View>

      {/* Dropdown suggestions */}
      {showDropdown && (
        <Animated.View style={{
          opacity: dropdownAnim,
          transform: [{ translateY: dropdownAnim.interpolate({ inputRange: [0, 1], outputRange: [-8, 0] }) }],
          position: 'absolute', top: 60, left: 0, right: 0, zIndex: 200,
          backgroundColor: theme.surface, borderRadius: 20,
          borderWidth: 1, borderColor: theme.border,
          shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 16,
          shadowOffset: { width: 0, height: 6 }, overflow: 'hidden',
        }}>
          {isFetching ? (
            <View style={{ padding: 20, alignItems: 'center' }}>
              <ActivityIndicator color={theme.accent} />
              <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', fontSize: 13, marginTop: 8 }}>
                Searching universities...
              </Text>
            </View>
          ) : (data?.results ?? []).length === 0 ? (
            <View style={{ padding: 20, alignItems: 'center' }}>
              <Ionicons name="search-outline" size={24} color={theme.textMuted} />
              <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', fontSize: 13, marginTop: 8 }}>
                No universities found
              </Text>
            </View>
          ) : (
            <FlatList
              data={data?.results ?? []}
              keyExtractor={(item) => `${item.nominatimPlaceId}-${item.name}`}
              scrollEnabled={false}
              renderItem={({ item, index }) => (
                <Pressable
                  onPress={() => handleSelect(item)}
                  style={({ pressed }) => ({
                    width: '100%',
                    alignSelf: 'stretch',
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 12,
                    paddingHorizontal: 16,
                    paddingVertical: 14,
                    backgroundColor: pressed ? theme.accentSoft : 'transparent',
                    borderBottomWidth: index < (data?.results ?? []).length - 1 ? 1 : 0,
                    borderBottomColor: theme.border,
                  })}
                >
                  <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: theme.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ color: theme.accent, fontFamily: 'Montserrat_700Bold', fontSize: 13 }}>
                      {item.shortName?.slice(0, 3) ?? item.name.slice(0, 2).toUpperCase()}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Text style={{ color: theme.text, fontFamily: 'Montserrat_600SemiBold', fontSize: 14 }} numberOfLines={1}>
                        {item.name}
                      </Text>
                      {item.verified && (
                        <Ionicons name="checkmark-circle" size={14} color={theme.success} />
                      )}
                    </View>
                    <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', fontSize: 12, marginTop: 2 }} numberOfLines={1}>
                      {[item.city, item.state, item.country].filter(Boolean).join(', ')}
                    </Text>
                  </View>
                  <Ionicons name="arrow-forward-outline" size={16} color={theme.textMuted} />
                </Pressable>
              )}
            />
          )}
        </Animated.View>
      )}
    </View>
  );
}

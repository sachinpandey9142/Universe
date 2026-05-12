import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TextInput, Pressable, FlatList, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useMutation } from '@tanstack/react-query';
import { Stack, router } from 'expo-router';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';
import { api } from '@/utils/api';
import * as Haptics from 'expo-haptics';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  contextData?: any;
}

export default function AiAssistantScreen() {
  const theme = getTheme(useAppStore((state) => state.theme));
  const { campusLatitude, campusLongitude } = useAppStore();
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', text: "Hi! I'm your Campus AI. Ask me about hostels, food, events, or marketplace items near you.", sender: 'ai' }
  ]);
  const [input, setInput] = useState('');
  const flatListRef = useRef<FlatList>(null);

  const { mutate: sendMessage, isPending } = useMutation({
    mutationFn: async (query: string) => {
      const { data } = await api.post('/ai/ask', {
        query,
        lat: campusLatitude,
        lng: campusLongitude
      });
      return data.data;
    },
    onSuccess: (data) => {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        text: data.text,
        sender: 'ai',
        contextData: data.contextData
      }]);
      setTimeout(() => flatListRef.current?.scrollToEnd(), 100);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  });

  const handleSend = () => {
    if (!input.trim()) return;
    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { id: Date.now().toString(), text: userMsg, sender: 'user' }]);
    sendMessage(userMsg);
    setTimeout(() => flatListRef.current?.scrollToEnd(), 100);
  };

  const renderContextData = (contextData: any) => {
    if (!contextData || !contextData.items || contextData.items.length === 0) return null;

    return (
      <View style={{ marginTop: 12, gap: 8 }}>
        {contextData.items.map((item: any, idx: number) => (
          <Pressable 
            key={idx} 
            style={[styles.contextCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
            onPress={() => {
              if (contextData.type === 'marketplace' && item._id) {
                router.push(`/marketplace/${item._id}`);
                return;
              }
              if (contextData.type === 'events' && item._id) {
                router.push(`/events/${item._id}`);
                return;
              }
              router.push({ pathname: '/search', params: { q: item.title || item.name } });
            }}
          >
            <Text style={{ color: theme.text, fontFamily: 'Inter_600SemiBold', fontSize: 14 }}>
              {item.title || item.name}
            </Text>
            {item.price && (
              <Text style={{ color: theme.accent, fontFamily: 'Inter_500Medium', fontSize: 13, marginTop: 4 }}>₹{item.price}</Text>
            )}
            {item.rating && (
              <Text style={{ color: '#F59E0B', fontFamily: 'Inter_500Medium', fontSize: 13, marginTop: 4 }}>⭐ {item.rating}</Text>
            )}
          </Pressable>
        ))}
      </View>
    );
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1, backgroundColor: theme.background }} keyboardVerticalOffset={90}>
      <Stack.Screen options={{ title: 'Campus AI', headerShadowVisible: false, headerStyle: { backgroundColor: theme.background }, headerTintColor: theme.text }} />

      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={item => item.id}
        contentContainerStyle={{ padding: 16, gap: 16 }}
        renderItem={({ item }) => {
          const isUser = item.sender === 'user';
          return (
            <View style={{ alignSelf: isUser ? 'flex-end' : 'flex-start', maxWidth: '80%' }}>
              <View style={[
                styles.bubble,
                { backgroundColor: isUser ? theme.accent : theme.surface, borderBottomRightRadius: isUser ? 4 : 16, borderBottomLeftRadius: isUser ? 16 : 4 }
              ]}>
                <Text style={{ color: isUser ? '#fff' : theme.text, fontFamily: 'Inter_400Regular', fontSize: 15, lineHeight: 22 }}>
                  {item.text}
                </Text>
              </View>
              {!isUser && renderContextData(item.contextData)}
            </View>
          );
        }}
      />

      <View style={[styles.inputContainer, { backgroundColor: theme.surface, borderTopColor: theme.border }]}>
        <TextInput
          style={[styles.input, { color: theme.text, backgroundColor: theme.background }]}
          placeholder="Ask something..."
          placeholderTextColor={theme.textMuted}
          value={input}
          onChangeText={setInput}
          onSubmitEditing={handleSend}
        />
        <Pressable 
          style={[styles.sendBtn, { backgroundColor: input.trim() ? theme.accent : theme.surface }]} 
          onPress={handleSend}
          disabled={!input.trim() || isPending}
        >
          {isPending ? (
            <Ionicons name="ellipsis-horizontal" size={20} color="#fff" />
          ) : (
            <Ionicons name="send" size={18} color={input.trim() ? '#fff' : theme.textMuted} style={{ marginLeft: 2 }} />
          )}
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  bubble: { padding: 12, paddingHorizontal: 16, borderRadius: 16 },
  contextCard: { padding: 12, borderRadius: 12, borderWidth: 1 },
  inputContainer: { flexDirection: 'row', padding: 12, paddingBottom: Platform.OS === 'ios' ? 24 : 12, borderTopWidth: 1, alignItems: 'center', gap: 10 },
  input: { flex: 1, height: 44, borderRadius: 22, paddingHorizontal: 16, fontFamily: 'Inter_400Regular', fontSize: 15 },
  sendBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});

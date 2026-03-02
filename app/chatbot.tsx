import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, Dimensions, ActivityIndicator } from 'react-native';
import { StaggerItem, BounceIn, Pulse, FadeSection } from '../src/components/Animated';
import { Text, Avatar } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import {
  useGetChatbotHistoryQuery,
  useSendChatbotMessageMutation,
  useClearChatbotHistoryMutation,
  type ChatbotMsg,
} from '../src/features/chatbot/chatbotApi';
import { Colors, Spacing, Radius, FontSize } from '../src/constants/theme';
import dayjs from 'dayjs';

const { width: SCREEN_W } = Dimensions.get('window');

const QUICK_PROMPTS = [
  '🎯 Gợi ý khóa học cho tôi',
  '📝 Làm sao để học hiệu quả?',
  '💻 Giải thích React hooks',
  '❓ Hướng dẫn sử dụng app',
];

export default function ChatbotScreen() {
  const { data, refetch } = useGetChatbotHistoryQuery();
  const [sendMessage, { isLoading: sending }] = useSendChatbotMessageMutation();
  const [clearHistory] = useClearChatbotHistoryMutation();

  const [input, setInput] = useState('');
  const [liveMessages, setLiveMessages] = useState<ChatbotMsg[]>([]);
  const flatRef = useRef<FlatList>(null);

  const apiMessages = data?.data?.messages || [];
  const existingIds = new Set(apiMessages.map(m => m.id));
  const allMessages = [...apiMessages, ...liveMessages.filter(m => !existingIds.has(m.id))];

  useEffect(() => {
    if (allMessages.length > 0) {
      setTimeout(() => flatRef.current?.scrollToEnd({ animated: false }), 200);
    }
  }, [apiMessages.length]);

  const handleSend = async (text?: string) => {
    const msg = (text || input).trim();
    if (!msg || sending) return;
    setInput('');

    // Optimistic: hiện tin nhắn user ngay
    const tempUser: ChatbotMsg = {
      id: `temp-${Date.now()}`,
      userId: '',
      role: 'user',
      content: msg,
      createdAt: new Date().toISOString(),
    };
    setLiveMessages(prev => [...prev, tempUser]);
    setTimeout(() => flatRef.current?.scrollToEnd({ animated: true }), 100);

    try {
      const res = await sendMessage(msg).unwrap();
      // Thêm response AI
      setLiveMessages(prev => [
        ...prev.filter(m => m.id !== tempUser.id),
        res.data.userMsg,
        res.data.aiMsg,
      ]);
      setTimeout(() => flatRef.current?.scrollToEnd({ animated: true }), 100);
    } catch {
      // Lỗi: thêm error message
      setLiveMessages(prev => [
        ...prev,
        { id: `err-${Date.now()}`, userId: '', role: 'assistant', content: '❌ Lỗi kết nối. Thử lại sau.', createdAt: new Date().toISOString() },
      ]);
    }
  };

  const handleClear = async () => {
    await clearHistory();
    setLiveMessages([]);
    refetch();
  };

  return (
    <KeyboardAvoidingView style={s.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {/* Header */}
      <LinearGradient colors={['#667eea', '#764ba2']} style={s.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <View style={s.headerCenter}>
          <Text style={s.headerTitle}>🤖 Trợ lý AI</Text>
          <Text style={s.headerSub}>Powered by Llama 3</Text>
        </View>
        <TouchableOpacity onPress={handleClear}>
          <Ionicons name="trash-outline" size={20} color="rgba(255,255,255,0.7)" />
        </TouchableOpacity>
      </LinearGradient>

      {/* Messages */}
      <FlatList
        ref={flatRef}
        data={allMessages}
        keyExtractor={m => m.id}
        contentContainerStyle={{ padding: Spacing.md, paddingBottom: 8, flexGrow: 1 }}
        ListEmptyComponent={() => (
          <View style={s.emptyContainer}>
            <Text style={s.emptyIcon}>🤖</Text>
            <Text style={s.emptyTitle}>Xin chào! Tôi là trợ lý AI</Text>
            <Text style={s.emptyDesc}>Hỏi tôi bất cứ điều gì về khóa học, lập trình, hoặc cách sử dụng app!</Text>
            <View style={s.quickPrompts}>
              {QUICK_PROMPTS.map((p, i) => (
                <BounceIn key={i} delay={i * 100}>
                  <TouchableOpacity style={s.quickBtn} onPress={() => handleSend(p)}>
                    <Text style={s.quickText}>{p}</Text>
                  </TouchableOpacity>
                </BounceIn>
              ))}
            </View>
          </View>
        )}
        renderItem={({ item }) => {
          const isUser = item.role === 'user';
          return (
            <View style={[s.bubbleRow, isUser ? s.bubbleRowR : s.bubbleRowL]}>
              {!isUser && (
                <View style={s.botAvatar}>
                  <Text style={{ fontSize: 16 }}>🤖</Text>
                </View>
              )}
              <View style={[isUser ? s.bubbleUser : s.bubbleBot]}>
                <Text style={[s.bubbleText, isUser && { color: '#fff' }]}>{item.content}</Text>
                <Text style={[s.bubbleTime, isUser && { color: 'rgba(255,255,255,0.6)' }]}>
                  {dayjs(item.createdAt).format('HH:mm')}
                </Text>
              </View>
            </View>
          );
        }}
      />

      {/* Typing indicator */}
      {sending && (
        <Pulse>
          <View style={s.typingRow}>
            <View style={s.botAvatar}><Text style={{ fontSize: 14 }}>🤖</Text></View>
            <View style={s.typingBubble}>
              <ActivityIndicator size="small" color={Colors.primary} />
              <Text style={s.typingText}>AI đang suy nghĩ...</Text>
            </View>
          </View>
        </Pulse>
      )}

      {/* Input bar */}
      <View style={s.inputBar}>
        <TextInput
          style={s.input}
          value={input}
          onChangeText={setInput}
          placeholder="Hỏi AI bất cứ điều gì..."
          placeholderTextColor={Colors.textMuted}
          multiline
          editable={!sending}
        />
        <TouchableOpacity onPress={() => handleSend()} disabled={!input.trim() || sending}>
          <LinearGradient
            colors={input.trim() && !sending ? ['#667eea', '#764ba2'] : [Colors.border, Colors.border]}
            style={s.sendBtn}
          >
            <Ionicons name="send" size={18} color="#fff" />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  // Header
  header: { flexDirection: 'row', alignItems: 'center', paddingTop: 55, paddingHorizontal: Spacing.lg, paddingBottom: Spacing.md, gap: 12 },
  headerCenter: { flex: 1 },
  headerTitle: { fontSize: FontSize.lg, fontWeight: '700', color: '#fff' },
  headerSub: { fontSize: 10, color: 'rgba(255,255,255,0.7)' },
  // Empty state
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: Spacing.xl },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.text, marginBottom: 8, textAlign: 'center' },
  emptyDesc: { fontSize: FontSize.sm, color: Colors.textMuted, textAlign: 'center', marginBottom: 24, lineHeight: 20 },
  quickPrompts: { width: '100%', gap: 8 },
  quickBtn: { backgroundColor: Colors.surfaceLight, borderRadius: Radius.lg, paddingHorizontal: Spacing.md, paddingVertical: 12, borderWidth: 1, borderColor: Colors.border },
  quickText: { fontSize: FontSize.sm, color: Colors.text },
  // Bubbles
  bubbleRow: { flexDirection: 'row', marginBottom: 10, gap: 8, alignItems: 'flex-end' },
  bubbleRowR: { justifyContent: 'flex-end' },
  bubbleRowL: { justifyContent: 'flex-start' },
  bubbleUser: { backgroundColor: '#667eea', borderRadius: 16, borderBottomRightRadius: 4, paddingHorizontal: 14, paddingVertical: 10, maxWidth: '75%' },
  bubbleBot: { backgroundColor: Colors.surfaceLight, borderRadius: 16, borderBottomLeftRadius: 4, paddingHorizontal: 14, paddingVertical: 10, maxWidth: '75%', borderWidth: 1, borderColor: Colors.border },
  botAvatar: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#f0f0f0', justifyContent: 'center', alignItems: 'center' },
  bubbleText: { fontSize: FontSize.md, color: Colors.text, lineHeight: 22 },
  bubbleTime: { fontSize: 9, color: Colors.textMuted, textAlign: 'right', marginTop: 4 },
  // Typing
  typingRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: Spacing.md, paddingBottom: 8 },
  typingBubble: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: Colors.surfaceLight, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 },
  typingText: { fontSize: FontSize.xs, color: Colors.textMuted, fontStyle: 'italic' },
  // Input
  inputBar: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderTopWidth: 0.5, borderTopColor: Colors.border },
  input: { flex: 1, backgroundColor: Colors.inputBg, borderRadius: Radius.xl, paddingHorizontal: Spacing.base, paddingVertical: 10, color: Colors.text, fontSize: FontSize.md, maxHeight: 100, borderWidth: 1, borderColor: Colors.border },
  sendBtn: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
});

import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, Modal, Dimensions } from 'react-native';
import { Pulse } from '../../src/components/Animated';
import { Text, Avatar } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import { useLocalSearchParams, router } from 'expo-router';
import { io, Socket } from 'socket.io-client';
import * as ImagePicker from 'expo-image-picker';
import EmojiPicker, { type EmojiType } from 'rn-emoji-keyboard';
import { useGetMessagesQuery, useMarkReadMutation, useSendImageMessageMutation, type Message } from '../../src/features/chat/chatApi';
import { getAssetUrl } from '../../src/constants/api';
import { useAppSelector } from '../../src/store/store';
import { SOCKET_URL } from '../../src/constants/api';
import { storage } from '../../src/utils/storage';
import { Colors, Spacing, Radius, FontSize } from '../../src/constants/theme';
import dayjs from 'dayjs';

const { width: SCREEN_W } = Dimensions.get('window');

export default function ChatDetailScreen() {
  const { id: convId } = useLocalSearchParams<{ id: string }>();
  const { data, refetch } = useGetMessagesQuery({ convId: convId! });
  const [markRead] = useMarkReadMutation();
  const [sendImage, { isLoading: sendingImage }] = useSendImageMessageMutation();
  const user = useAppSelector(s => s.auth.user);

  const [input, setInput] = useState('');
  const [liveMessages, setLiveMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const flatRef = useRef<FlatList>(null);
  const typingTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const apiMessages = data?.data?.messages || [];
  const existingIds = new Set(apiMessages.map(m => m.id));
  const allMessages = [...apiMessages, ...liveMessages.filter(m => !existingIds.has(m.id))];

  // Socket connect
  useEffect(() => {
    let s: Socket | null = null;

    const connect = async () => {
      const token = await storage.getToken();
      if (!token) return;
      s = io(SOCKET_URL, { auth: { token }, transports: ['websocket', 'polling'] });
      s.emit('join', { conversationId: convId });
      setSocket(s);
      markRead(convId!);
    };
    connect();

    return () => {
      if (s) {
        s.emit('leave', { conversationId: convId });
        s.disconnect();
      }
      setSocket(null);
    };
  }, [convId]);

  // Listen messages
  useEffect(() => {
    if (!socket) return;
    const handler = (msg: Message) => {
      if (msg.conversationId === convId) {
        setLiveMessages(prev => [...prev, msg]);
        markRead(convId!);
        setTimeout(() => flatRef.current?.scrollToEnd({ animated: true }), 100);
      }
    };
    socket.on('new_message', handler);
    socket.on('user_typing', () => setIsTyping(true));
    socket.on('user_stop_typing', () => setIsTyping(false));
    return () => { socket.off('new_message', handler); };
  }, [socket, convId]);

  // Auto scroll on new data
  useEffect(() => {
    if (allMessages.length > 0) setTimeout(() => flatRef.current?.scrollToEnd({ animated: false }), 200);
  }, [apiMessages.length]);

  const handleSend = () => {
    const text = input.trim();
    if (!text || !socket) return;
    socket.emit('send_message', { conversationId: convId, content: text });
    setInput('');
    socket.emit('stop_typing', { conversationId: convId });
  };

  const handleInputChange = (text: string) => {
    setInput(text);
    if (!socket) return;
    socket.emit('typing', { conversationId: convId });
    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => socket.emit('stop_typing', { conversationId: convId }), 2000);
  };

  // ── Image picker ──────────────────────────────────────────────────────
  const handlePickImage = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      allowsEditing: false,
    });

    if (!result.canceled && result.assets[0]) {
      try {
        await sendImage({ convId: convId!, imageUri: result.assets[0].uri }).unwrap();
        refetch();
      } catch { /* handled by mutation */ }
    }
  };

  // ── Emoji ────────────────────────────────────────────────────────────
  const handleEmojiSelect = (emoji: EmojiType) => {
    setInput(prev => prev + emoji.emoji);
  };

  return (
    <KeyboardAvoidingView style={s.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Chat</Text>
        <View style={{ width: 22 }} />
      </View>

      {/* Messages */}
      <FlatList
        ref={flatRef}
        data={allMessages}
        keyExtractor={m => m.id}
        contentContainerStyle={{ padding: Spacing.md, paddingBottom: 8 }}
        renderItem={({ item }) => {
          const isMine = item.senderId === user?.id;
          const isImage = item.type === 'image' && item.imageUrl;

          return (
            <View style={[s.bubbleRow, isMine ? s.bubbleRowR : s.bubbleRowL]}>
              {!isMine && <Avatar.Image size={28} source={getAssetUrl(item.sender?.avatarUrl) ? { uri: getAssetUrl(item.sender?.avatarUrl)! } : require('../../assets/images/icon.png')} />}
              <View style={[isMine ? s.bubbleMine : s.bubbleOther, isImage && s.bubbleImage]}>
                {!isMine && <Text style={s.senderName}>{item.sender?.name}</Text>}
                {isImage ? (
                  <TouchableOpacity onPress={() => setPreviewImage(getAssetUrl(item.imageUrl))}>
                    <Image
                      source={getAssetUrl(item.imageUrl)}
                      style={s.chatImage}
                      contentFit="cover"
                      transition={200}
                    />
                  </TouchableOpacity>
                ) : (
                  <Text style={[s.bubbleText, isMine && { color: '#fff' }]}>{item.content}</Text>
                )}
                {item.content && isImage && (
                  <Text style={[s.bubbleText, isMine && { color: '#fff' }, { marginTop: 4 }]}>{item.content}</Text>
                )}
                <Text style={[s.bubbleTime, isMine && { color: 'rgba(255,255,255,0.6)' }]}>{dayjs(item.createdAt).format('HH:mm')}</Text>
              </View>
            </View>
          );
        }}
      />

      {isTyping && (
        <Pulse>
          <View style={s.typingRow}>
            <Text style={s.typingText}>đang gõ...</Text>
          </View>
        </Pulse>
      )}

      {/* Input bar */}
      <View style={s.inputBar}>
        <TouchableOpacity onPress={handlePickImage} disabled={sendingImage} style={s.iconBtn}>
          <Ionicons name="image-outline" size={24} color={sendingImage ? Colors.border : Colors.primary} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setEmojiOpen(true)} style={s.iconBtn}>
          <Ionicons name="happy-outline" size={24} color={Colors.primary} />
        </TouchableOpacity>
        <TextInput
          style={s.input}
          value={input}
          onChangeText={handleInputChange}
          placeholder="Nhập tin nhắn..."
          placeholderTextColor={Colors.textMuted}
          multiline
        />
        <TouchableOpacity onPress={handleSend} disabled={!input.trim()}>
          <LinearGradient colors={input.trim() ? [Colors.primary, Colors.primaryDark] : [Colors.border, Colors.border]} style={s.sendBtn}>
            <Ionicons name="send" size={18} color="#fff" />
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Emoji Keyboard */}
      <EmojiPicker
        onEmojiSelected={handleEmojiSelect}
        open={emojiOpen}
        onClose={() => setEmojiOpen(false)}
      />

      {/* Image Preview Modal */}
      <Modal visible={!!previewImage} transparent animationType="fade">
        <View style={s.previewOverlay}>
          <TouchableOpacity style={s.previewClose} onPress={() => setPreviewImage(null)}>
            <Ionicons name="close" size={28} color="#fff" />
          </TouchableOpacity>
          {previewImage && (
            <Image
              source={previewImage}
              style={s.previewImg}
              contentFit="contain"
            />
          )}
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 55, paddingHorizontal: Spacing.lg, paddingBottom: Spacing.md, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  headerTitle: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.text },
  bubbleRow: { flexDirection: 'row', marginBottom: Spacing.sm, gap: 6, alignItems: 'flex-end' },
  bubbleRowR: { justifyContent: 'flex-end' },
  bubbleRowL: { justifyContent: 'flex-start' },
  bubbleMine: { backgroundColor: Colors.primary, borderRadius: 16, borderBottomRightRadius: 4, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, maxWidth: '70%' },
  bubbleOther: { backgroundColor: Colors.surfaceLight, borderRadius: 16, borderBottomLeftRadius: 4, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, maxWidth: '70%' },
  bubbleImage: { paddingHorizontal: 4, paddingTop: 4 },
  senderName: { fontSize: FontSize.xs, color: Colors.primary, fontWeight: '700', marginBottom: 2 },
  bubbleText: { fontSize: FontSize.md, color: Colors.text, lineHeight: 20 },
  bubbleTime: { fontSize: 9, color: Colors.textMuted, textAlign: 'right', marginTop: 2 },
  // Chat image
  chatImage: { width: SCREEN_W * 0.55, height: SCREEN_W * 0.4, borderRadius: 12 },
  typingRow: { paddingHorizontal: Spacing.lg, paddingBottom: 4 },
  typingText: { fontSize: FontSize.xs, color: Colors.textMuted, fontStyle: 'italic' },
  // Input bar
  inputBar: { flexDirection: 'row', alignItems: 'flex-end', gap: 6, paddingHorizontal: Spacing.sm, paddingVertical: Spacing.sm, borderTopWidth: 0.5, borderTopColor: Colors.border },
  iconBtn: { paddingBottom: 8 },
  input: { flex: 1, backgroundColor: Colors.inputBg, borderRadius: Radius.xl, paddingHorizontal: Spacing.base, paddingVertical: 10, color: Colors.text, fontSize: FontSize.md, maxHeight: 100, borderWidth: 1, borderColor: Colors.border },
  sendBtn: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  // Image preview modal
  previewOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.95)', justifyContent: 'center', alignItems: 'center' },
  previewClose: { position: 'absolute', top: 50, right: 20, zIndex: 10 },
  previewImg: { width: SCREEN_W, height: SCREEN_W },
});

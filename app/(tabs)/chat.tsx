import React, { useEffect } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { Text, Avatar } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useAppSelector } from '../../src/store/store';
import { useGetConversationsQuery } from '../../src/features/chat/chatApi';
import { getAssetUrl } from '../../src/constants/api';
import { Colors, Spacing, Radius, FontSize } from '../../src/constants/theme';
import { timeAgo } from '../../src/utils/format';

export default function ChatTab() {
  const isAuth = useAppSelector(s => s.auth.isAuthenticated);
  const { data, isLoading, refetch } = useGetConversationsQuery(undefined, { skip: !isAuth, pollingInterval: 15000 });
  const convs = data?.data || [];

  if (!isAuth) {
    return (
      <View style={s.center}>
        <Ionicons name="chatbubbles-outline" size={48} color={Colors.textMuted} />
        <Text style={s.emptyText}>Đăng nhập để nhắn tin với giảng viên</Text>
        <TouchableOpacity onPress={() => router.push('/(auth)/login')} style={s.loginBtn}>
          <Text style={s.loginBtnText}>Đăng nhập</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={s.container}>
      <View style={s.headerGrad}>
        <Text style={s.title}>💬 Tin nhắn</Text>
        <TouchableOpacity>
          <Ionicons name="search" size={22} color={Colors.text} />
        </TouchableOpacity>
      </View>
      <FlatList
        data={convs}
        keyExtractor={c => c.id}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={Colors.primary} />}
        renderItem={({ item }) => {
          const name = item.instructor?.user?.name || 'Giảng viên';
          const avatar = item.instructor?.user?.avatarUrl;
          return (
            <TouchableOpacity style={s.convItem} activeOpacity={0.7} onPress={() => router.push(`/chat/${item.id}`)}>
              <Avatar.Image size={48} source={getAssetUrl(avatar) ? { uri: getAssetUrl(avatar)! } : require('../../assets/images/icon.png')} />
              <View style={s.convBody}>
                <Text style={s.convName} numberOfLines={1}>{name}</Text>
                <Text style={s.convMsg} numberOfLines={1}>{item.lastMessage || 'Chưa có tin nhắn'}</Text>
              </View>
              {item.lastMessageAt && (
                <Text style={s.convTime}>{timeAgo(item.lastMessageAt)}</Text>
              )}
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          <View style={s.center}>
            <Ionicons name="chatbubbles-outline" size={48} color={Colors.textMuted} />
            <Text style={s.emptyText}>Chưa có cuộc hội thoại nào</Text>
            <Text style={s.emptyHint}>Vào trang giảng viên để bắt đầu chat</Text>
          </View>
        }
      />
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  headerGrad: { paddingTop: Spacing.xl, paddingHorizontal: Spacing.lg, paddingBottom: Spacing.lg, backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: FontSize.xl, fontWeight: '800', color: Colors.text },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: Spacing.md },
  emptyText: { color: Colors.textMuted, fontSize: FontSize.md },
  emptyHint: { color: Colors.textMuted, fontSize: FontSize.sm },
  loginBtn: { backgroundColor: Colors.primary, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, borderRadius: Radius.lg },
  loginBtnText: { color: '#fff', fontWeight: '700' },
  convItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md },
  convBody: { flex: 1 },
  convName: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text },
  convMsg: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 2 },
  convTime: { fontSize: FontSize.xs, color: Colors.textMuted },
});


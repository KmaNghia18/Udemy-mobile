import React from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, RefreshControl, Alert } from 'react-native';
import { StaggerItem, ScalePress } from '../src/components/Animated';
import { Text } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useGetNotificationsQuery, useMarkNotifReadMutation, useMarkAllNotifReadMutation, useDeleteNotifMutation } from '../src/features/notifications/notificationApi';
import { Colors, Spacing, Radius, FontSize } from '../src/constants/theme';
import { timeAgo } from '../src/utils/format';

const typeIcons: Record<string, string> = {
  order_completed: '💰', new_course_review: '⭐', new_instructor_review: '⭐',
  new_discussion: '💬', discussion_reply: '💬', quiz_completed: '📝',
  new_promotion: '🎁', welcome: '👋', new_lesson: '📖',
};

export default function NotificationsScreen() {
  const { data, isLoading, refetch } = useGetNotificationsQuery();
  const [markRead] = useMarkNotifReadMutation();
  const [markAllRead] = useMarkAllNotifReadMutation();
  const [deleteNotif] = useDeleteNotifMutation();
  const notifs = data?.data?.notifications || [];

  return (
    <View style={s.container}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()}><Ionicons name="arrow-back" size={22} color={Colors.text} /></TouchableOpacity>
        <Text style={s.title}>🔔 Thông báo</Text>
        <TouchableOpacity onPress={() => markAllRead()}>
          <Ionicons name="checkmark-done" size={22} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={notifs}
        keyExtractor={n => n.id}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={Colors.primary} />}
        contentContainerStyle={{ paddingBottom: 40 }}
        renderItem={({ item, index }) => (
          <StaggerItem index={index} delay={50}>
            <ScalePress>
              <TouchableOpacity
                style={[s.notifItem, !item.isRead && s.notifUnread]}
                onPress={() => { if (!item.isRead) markRead(item.id); }}
                onLongPress={() => Alert.alert('Xóa thông báo?', '', [{ text: 'Hủy' }, { text: 'Xóa', style: 'destructive', onPress: () => deleteNotif(item.id) }])}
                activeOpacity={0.7}
              >
                <Text style={s.notifIcon}>{typeIcons[item.type] || '📌'}</Text>
                <View style={s.notifBody}>
                  <Text style={s.notifTitle}>{item.title}</Text>
                  <Text style={s.notifMsg} numberOfLines={2}>{item.message}</Text>
                  <Text style={s.notifTime}>{timeAgo(item.createdAt)}</Text>
                </View>
                {!item.isRead && <View style={s.dot} />}
              </TouchableOpacity>
            </ScalePress>
          </StaggerItem>
        )}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="notifications-outline" size={64} color={Colors.textMuted} />
            <Text style={s.emptyText}>Chưa có thông báo</Text>
          </View>
        }
      />
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 55, paddingHorizontal: Spacing.lg, paddingBottom: Spacing.md },
  title: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.text },
  notifItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  notifUnread: { backgroundColor: 'rgba(102, 126, 234, 0.08)' },
  notifIcon: { fontSize: 24 },
  notifBody: { flex: 1 },
  notifTitle: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.text },
  notifMsg: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 2, lineHeight: 16 },
  notifTime: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 4 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.primary },
  empty: { justifyContent: 'center', alignItems: 'center', paddingTop: 80, gap: Spacing.md },
  emptyText: { color: Colors.textMuted, fontSize: FontSize.md },
});

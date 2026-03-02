import React from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, RefreshControl, Alert } from 'react-native';
import { StaggerItem, ScalePress } from '../src/components/Animated';
import { Text, Chip } from 'react-native-paper';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useGetMyOrdersQuery, useCancelOrderMutation } from '../src/features/orders/orderApi';
import { getAssetUrl } from '../src/constants/api';
import { Colors, Spacing, Radius, FontSize } from '../src/constants/theme';
import { formatPrice, formatDate } from '../src/utils/format';

const statusMap: Record<string, { label: string; color: string }> = {
  pending: { label: 'Chờ xử lý', color: Colors.warning },
  completed: { label: 'Hoàn thành', color: Colors.success },
  cancelled: { label: 'Đã hủy', color: Colors.error },
  refunded: { label: 'Hoàn tiền', color: Colors.textMuted },
};

export default function OrdersScreen() {
  const { data, isLoading, refetch } = useGetMyOrdersQuery();
  const [cancelOrder] = useCancelOrderMutation();
  const orders = data?.data || [];

  const handleCancel = (id: string) => {
    Alert.alert('Hủy đơn hàng?', 'Bạn có chắc muốn hủy?', [
      { text: 'Không' },
      { text: 'Hủy đơn', style: 'destructive', onPress: () => cancelOrder(id) },
    ]);
  };

  return (
    <View style={s.container}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()}><Ionicons name="arrow-back" size={22} color={Colors.text} /></TouchableOpacity>
        <Text style={s.title}>📋 Lịch sử đơn hàng</Text>
        <View style={{ width: 22 }} />
      </View>

      <FlatList
        data={orders}
        keyExtractor={o => o.id}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={Colors.primary} />}
        contentContainerStyle={{ paddingHorizontal: Spacing.lg, paddingBottom: 40 }}
        renderItem={({ item }) => {
          const st = statusMap[item.status] || statusMap.pending;
          return (
            <StaggerItem index={0} delay={80}>
              <ScalePress>
                <View style={s.card}>
              <Image source={getAssetUrl(item.course?.thumbnailUrl) || 'https://via.placeholder.com/80x80'} style={s.thumb} contentFit="cover" />
              <View style={s.cardBody}>
                <Text style={s.cardTitle} numberOfLines={2}>{item.course?.name || 'Khóa học'}</Text>
                <Text style={s.cardDate}>{formatDate(item.createdAt)}</Text>
                <View style={s.cardFooter}>
                  {item.status !== 'completed' && (
                    <Chip mode="flat" textStyle={{ color: st.color, fontSize: FontSize.xs, fontWeight: '600' }}
                      style={[s.statusChip, { borderColor: st.color }]}>{st.label}</Chip>
                  )}
                  <Text style={s.amount}>{formatPrice(item.finalPrice)}</Text>
                  {item.status === 'pending' && (
                    <TouchableOpacity onPress={() => handleCancel(item.id)}>
                      <Ionicons name="close-circle-outline" size={22} color={Colors.error} />
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            </View>
              </ScalePress>
            </StaggerItem>
          );
        }}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="receipt-outline" size={64} color={Colors.textMuted} />
            <Text style={s.emptyText}>Chưa có đơn hàng nào</Text>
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
  card: { flexDirection: 'row', backgroundColor: Colors.surface, borderRadius: Radius.md, overflow: 'hidden', marginBottom: Spacing.md },
  thumb: { width:100, alignSelf: 'stretch' },
  cardBody: { flex: 1, padding: Spacing.md, justifyContent: 'center' },
  cardTitle: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.text },
  cardDate: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 4 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', marginTop: Spacing.sm, gap: Spacing.md },
  statusChip: { backgroundColor: 'transparent', borderWidth: 1, height: 26 },
  amount: { flex: 1, textAlign: 'right', fontSize: FontSize.md, fontWeight: '800', color: Colors.primary },
  empty: { justifyContent: 'center', alignItems: 'center', paddingTop: 80, gap: Spacing.md },
  emptyText: { color: Colors.textMuted, fontSize: FontSize.md },
});

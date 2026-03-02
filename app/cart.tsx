import React, { useState } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, Alert, TextInput } from 'react-native';
import { StaggerItem, ScalePress, FadeSection } from '../src/components/Animated';
import { Text } from 'react-native-paper';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useGetCartQuery, useRemoveFromCartMutation, useClearCartMutation, useValidateCouponMutation, CartItem } from '../src/features/cart/cartApi';
import { getAssetUrl } from '../src/constants/api';
import { useCreateOrderMutation, useCompleteOrderMutation } from '../src/features/orders/orderApi';
import { Colors, Spacing, Radius, FontSize } from '../src/constants/theme';
import { formatPrice } from '../src/utils/format';
import Toast from 'react-native-toast-message';

interface CouponData {
  couponId: number; code: string; discountType: string; discountValue: number;
  originalPrice: number; discountAmount: number; finalPrice: number;
}

export default function CartScreen() {
  const { data, isLoading } = useGetCartQuery();
  const [removeItem] = useRemoveFromCartMutation();
  const [clearCart] = useClearCartMutation();
  const [createOrder, { isLoading: ordering }] = useCreateOrderMutation();
  const [completeOrder] = useCompleteOrderMutation();
  const [validateCoupon] = useValidateCouponMutation();

  const cartData = data?.data;
  const items = cartData?.items || [];
  const total = cartData?.totalPrice || 0;

  // Per-course coupon state: { [courseId]: { input, result, error, loading } }
  const [coupons, setCoupons] = useState<Record<string, {
    input: string; result: CouponData | null; error: string; loading: boolean;
  }>>({});

  const getCoupon = (courseId: string) => coupons[courseId] || { input: '', result: null, error: '', loading: false };

  const setCouponField = (courseId: string, field: Partial<typeof coupons[string]>) => {
    setCoupons(prev => ({ ...prev, [courseId]: { ...getCoupon(courseId), ...field } }));
  };

  const handleApplyCoupon = async (courseId: string) => {
    const c = getCoupon(courseId);
    if (!c.input.trim()) return;
    setCouponField(courseId, { error: '', result: null, loading: true });
    try {
      const res = await validateCoupon({ code: c.input.trim(), courseId }).unwrap();
      setCouponField(courseId, { result: res.data, loading: false });
      Toast.show({ type: 'success', text1: 'Áp dụng mã thành công!' });
    } catch (err: any) {
      setCouponField(courseId, { error: err?.data?.message || 'Mã không hợp lệ hoặc đã hết hạn', loading: false });
    }
  };

  const handleRemoveCoupon = (courseId: string) => {
    setCouponField(courseId, { input: '', result: null, error: '' });
  };

  // Calculate total discount
  const totalDiscount = items.reduce((sum, item) => {
    const c = getCoupon(item.courseId);
    return sum + (c.result?.discountAmount || 0);
  }, 0);
  const finalTotal = total - totalDiscount;

  const handleRemove = (courseId: string) => {
    Alert.alert('Xóa', 'Xóa khóa học khỏi giỏ hàng?', [
      { text: 'Hủy' },
      { text: 'Xóa', style: 'destructive', onPress: () => removeItem(courseId) },
    ]);
  };

  const handleCheckout = async () => {
    if (items.length === 0) return;
    try {
      for (const item of items) {
        const c = getCoupon(item.courseId);
        const payload: { courseId: string; couponCode?: string } = { courseId: item.courseId };
        if (c.result) payload.couponCode = c.result.code;
        const res = await createOrder(payload).unwrap();
        await completeOrder({ id: res.data.id }).unwrap();
      }
      Toast.show({ type: 'success', text1: 'Mua thành công!', text2: 'Bạn có thể bắt đầu học ngay' });
      router.replace('/(tabs)/my-courses');
    } catch (err: any) {
      Toast.show({ type: 'error', text1: 'Lỗi thanh toán', text2: err?.data?.message || 'Vui lòng thử lại' });
    }
  };

  const renderItem = ({ item }: { item: CartItem }) => {
    const c = getCoupon(item.courseId);
    const price = Number(item.course?.priceTier?.price || 0);

    return (
      <StaggerItem index={0} delay={80}>
        <ScalePress>
          <View style={s.cardContainer}>
        <View style={s.card}>
          <Image source={getAssetUrl(item.course?.thumbnailUrl, item.course?.updatedAt) || 'https://via.placeholder.com/100x70'} style={s.thumb} contentFit="cover" />
          <View style={s.cardBody}>
            <Text style={s.cardTitle} numberOfLines={2}>{item.course?.name}</Text>
            <Text style={s.cardInstructor}>Khóa học</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              {c.result ? (
                <>
                  <Text style={s.cardPriceOld}>{formatPrice(price)}</Text>
                  <Text style={s.cardPrice}>{formatPrice(c.result.finalPrice)}</Text>
                </>
              ) : (
                <Text style={s.cardPrice}>{formatPrice(price)}</Text>
              )}
            </View>
          </View>
          <TouchableOpacity onPress={() => handleRemove(item.courseId)} style={s.removeBtn}>
            <Ionicons name="close-circle" size={22} color={Colors.error} />
          </TouchableOpacity>
        </View>

        {/* Per-item coupon */}
        {c.result ? (
          <View style={s.couponApplied}>
            <Ionicons name="pricetag" size={14} color={Colors.success} />
            <Text style={s.couponAppliedText}>
              {c.result.code} • Giảm {c.result.discountType === 'percent' ? `${c.result.discountValue}%` : formatPrice(c.result.discountValue)}
              {' ('}−{formatPrice(c.result.discountAmount)}{')'}
            </Text>
            <TouchableOpacity onPress={() => handleRemoveCoupon(item.courseId)}>
              <Ionicons name="close" size={16} color={Colors.textMuted} />
            </TouchableOpacity>
          </View>
        ) : (
          <View style={s.couponRow}>
            <TextInput
              style={s.couponInput}
              placeholder="Nhập mã giảm giá..."
              placeholderTextColor={Colors.textMuted}
              value={c.input}
              onChangeText={t => setCouponField(item.courseId, { input: t.toUpperCase(), error: '' })}
              autoCapitalize="characters"
            />
            <TouchableOpacity
              onPress={() => handleApplyCoupon(item.courseId)}
              disabled={c.loading || !c.input.trim()}
              activeOpacity={0.7}
            >
              <LinearGradient
                colors={c.input.trim() ? [Colors.primary, Colors.primaryDark] : ['#ccc', '#bbb']}
                style={s.couponBtn}
              >
                <Text style={s.couponBtnText}>{c.loading ? '...' : 'Áp dụng'}</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}
        {!!c.error && <Text style={s.couponError}>{c.error}</Text>}
      </View>
        </ScalePress>
      </StaggerItem>
    );
  };

  return (
    <View style={s.container}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()}><Ionicons name="arrow-back" size={22} color={Colors.text} /></TouchableOpacity>
        <Text style={s.title}>🛒 Giỏ hàng ({items.length})</Text>
        {items.length > 0 && (
          <TouchableOpacity onPress={() => Alert.alert('Xóa tất cả?', '', [{ text: 'Hủy' }, { text: 'Xóa', style: 'destructive', onPress: () => clearCart() }])}>
            <Ionicons name="trash-outline" size={20} color={Colors.error} />
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={items}
        keyExtractor={i => String(i.id)}
        contentContainerStyle={{ paddingHorizontal: Spacing.lg, paddingBottom: 140 }}
        renderItem={renderItem}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="cart-outline" size={64} color={Colors.textMuted} />
            <Text style={s.emptyText}>Giỏ hàng trống</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/search')} style={s.browseBtn}>
              <Text style={s.browseBtnText}>Khám phá khóa học</Text>
            </TouchableOpacity>
          </View>
        }
      />

      {items.length > 0 && (
        <FadeSection delay={200}>
        <View style={s.bottomBar}>
          <View>
            <Text style={s.totalLabel}>Tổng cộng</Text>
            {totalDiscount > 0 ? (
              <View>
                <Text style={s.totalOriginal}>{formatPrice(total)}</Text>
                <Text style={s.totalPrice}>{formatPrice(finalTotal)}</Text>
              </View>
            ) : (
              <Text style={s.totalPrice}>{formatPrice(total)}</Text>
            )}
          </View>
          <TouchableOpacity onPress={handleCheckout} disabled={ordering} activeOpacity={0.8}>
            <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={s.checkoutBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
              <Ionicons name="card-outline" size={18} color="#fff" />
              <Text style={s.checkoutText}>{ordering ? 'Đang xử lý...' : 'Thanh toán'}</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
        </FadeSection>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 55, paddingHorizontal: Spacing.lg, paddingBottom: Spacing.md },
  title: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.text, flex: 1, textAlign: 'center' },
  // Card
  cardContainer: { marginBottom: Spacing.md },
  card: { flexDirection: 'row', backgroundColor: Colors.surface, borderRadius: Radius.md, overflow: 'hidden' },
  thumb: { width: 100, height: 70 },
  cardBody: { flex: 1, padding: Spacing.sm, justifyContent: 'center' },
  cardTitle: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.text },
  cardInstructor: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 2 },
  cardPrice: { fontSize: FontSize.sm, fontWeight: '800', color: Colors.primary, marginTop: 4 },
  cardPriceOld: { fontSize: FontSize.xs, color: Colors.textMuted, textDecorationLine: 'line-through', marginTop: 4 },
  removeBtn: { justifyContent: 'center', paddingHorizontal: Spacing.sm },
  // Per-item coupon
  couponRow: { flexDirection: 'row', gap: Spacing.xs, marginTop: Spacing.xs },
  couponInput: { flex: 1, backgroundColor: Colors.surface, borderRadius: Radius.sm, paddingHorizontal: Spacing.md, paddingVertical: 6, color: Colors.text, fontSize: FontSize.xs, borderWidth: 1, borderColor: Colors.border },
  couponBtn: { paddingHorizontal: Spacing.md, paddingVertical: 8, borderRadius: Radius.sm, justifyContent: 'center' },
  couponBtnText: { color: '#fff', fontWeight: '700', fontSize: FontSize.xs },
  couponApplied: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#e6f9f0', borderRadius: Radius.sm, paddingHorizontal: Spacing.sm, paddingVertical: 6, marginTop: Spacing.xs },
  couponAppliedText: { flex: 1, fontSize: FontSize.xs, fontWeight: '600', color: Colors.success },
  couponError: { color: Colors.error, fontSize: FontSize.xs, marginTop: 2, marginLeft: 2 },
  // Empty & Bottom
  empty: { justifyContent: 'center', alignItems: 'center', paddingTop: 80, gap: Spacing.md },
  emptyText: { color: Colors.textMuted, fontSize: FontSize.md },
  browseBtn: { backgroundColor: Colors.primary, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, borderRadius: Radius.lg },
  browseBtnText: { color: '#fff', fontWeight: '700' },
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, backgroundColor: Colors.surface, borderTopWidth: 0.5, borderTopColor: Colors.border },
  totalLabel: { fontSize: FontSize.xs, color: Colors.textSecondary },
  totalOriginal: { fontSize: FontSize.sm, color: Colors.textMuted, textDecorationLine: 'line-through' },
  totalPrice: { fontSize: FontSize.xl, fontWeight: '800', color: Colors.primary },
  checkoutBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, borderRadius: Radius.lg },
  checkoutText: { color: '#fff', fontSize: FontSize.md, fontWeight: '700' },
});

import React from 'react';
import { View, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { Text } from 'react-native-paper';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors, Spacing, Radius, FontSize } from '../constants/theme';
import { formatPrice } from '../utils/format';
import { getAssetUrl } from '../constants/api';
import type { Course } from '../features/courses/courseApi';
import { useToggleWishlistMutation, useCheckWishlistQuery } from '../features/wishlist/wishlistApi';
import { useAppSelector } from '../store/store';

const CARD_WIDTH = (Dimensions.get('window').width - Spacing.lg * 2 - Spacing.md) / 2;

export default function CourseCard({ course }: { course: Course }) {
  const rating = Number(course.averageRating || 0);
  const originalPrice = Number(course.price);
  const finalPrice = Number(course.finalPrice != null ? course.finalPrice : course.price);
  const hasDiscount = course.activePromotion && finalPrice < originalPrice;
  const isAuth = useAppSelector(s => s.auth.isAuthenticated);
  const { data: wishData } = useCheckWishlistQuery(
    { targetType: 'course', targetId: course.id },
    { skip: !isAuth }
  );
  const [toggleWishlist] = useToggleWishlistMutation();
  const isLiked = wishData?.data?.liked ?? false;

  const handleToggle = () => {
    if (!isAuth) { router.push('/(auth)/login'); return; }
    toggleWishlist({ targetType: 'course', targetId: course.id });
  };

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.85}
      onPress={() => router.push(`/course/${course.id}`)}
    >
      {hasDiscount && (
        <View style={styles.discountBadge}>
          <Text style={styles.discountBadgeText}>-{Number(course.activePromotion!.discountPercent)}%</Text>
        </View>
      )}
      <Image
          source={getAssetUrl(course.thumbnailUrl, course.updatedAt) || 'https://via.placeholder.com/300x180'}
          style={styles.thumbnail}
          contentFit="contain"
          transition={200}
          cachePolicy="none"
        />
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={2}>{course.name}</Text>
        <View style={styles.bottomRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.instructor} numberOfLines={1}>
              {course.instructor?.user?.name || 'Giảng viên'}
            </Text>
            <View style={styles.ratingRow}>
              <Ionicons name="star" size={12} color={Colors.star} />
              <Text style={styles.rating}>{rating.toFixed(1)}</Text>
              <Text style={styles.reviews}>({course.totalReviews || 0})</Text>
            </View>
          </View>
          <TouchableOpacity onPress={handleToggle} style={styles.bookmarkBtn}>
            <Ionicons name={isLiked ? 'bookmark' : 'bookmark-outline'} size={22}
              color={isLiked ? Colors.primary : Colors.textMuted} />
          </TouchableOpacity>
        </View>
        {hasDiscount ? (
          <View style={styles.priceRow}>
            <Text style={styles.price}>
              {finalPrice > 0 ? formatPrice(finalPrice) : 'Miễn phí'}
            </Text>
            <Text style={styles.originalPrice}>{formatPrice(originalPrice)}</Text>
          </View>
        ) : (
          <Text style={styles.price}>
            {finalPrice > 0 ? formatPrice(finalPrice) : 'Miễn phí'}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    overflow: 'hidden',
    marginBottom: Spacing.base,
  },
  thumbnail: { width: '100%', height: CARD_WIDTH * 0.6, backgroundColor: '#f0f0f5' },
  body: { padding: Spacing.sm },
  name: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.text, marginBottom: 2 },
  bottomRow: { flexDirection: 'row', alignItems: 'center' },
  instructor: { fontSize: FontSize.xs, color: Colors.text, fontWeight: '700', marginBottom: 4 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginBottom: 4 },
  rating: { fontSize: FontSize.xs, color: Colors.star, fontWeight: '700' },
  reviews: { fontSize: FontSize.xs, color: Colors.textMuted },
  bookmarkBtn: { paddingLeft: Spacing.xs },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  price: { fontSize: FontSize.md, fontWeight: '800', color: Colors.primary },
  originalPrice: { fontSize: FontSize.xs, color: Colors.textMuted, textDecorationLine: 'line-through' },
  discountBadge: { position: 'absolute', top: 6, left: 6, backgroundColor: '#ff4757', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2, zIndex: 10 },
  discountBadgeText: { color: '#fff', fontSize: FontSize.xs - 1, fontWeight: '800' },
});

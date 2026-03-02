import React from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { StaggerItem, ScalePress } from '../src/components/Animated';
import { Text } from 'react-native-paper';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useGetWishlistCoursesQuery, useToggleWishlistMutation } from '../src/features/wishlist/wishlistApi';
import { getAssetUrl } from '../src/constants/api';
import { Colors, Spacing, Radius, FontSize } from '../src/constants/theme';
import { formatPrice } from '../src/utils/format';

export default function WishlistScreen() {
  const { data, isLoading, refetch } = useGetWishlistCoursesQuery();
  const [toggle] = useToggleWishlistMutation();
  const items = data?.data || [];

  const handleRemove = (courseId: string) => {
    toggle({ targetType: 'course', targetId: courseId });
  };

  return (
    <View style={s.container}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()}><Ionicons name="arrow-back" size={22} color={Colors.text} /></TouchableOpacity>
        <Text style={s.title}>❤️ Yêu thích ({items.length})</Text>
        <View style={{ width: 22 }} />
      </View>

      <FlatList
        data={items}
        keyExtractor={i => String(i.id)}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={Colors.primary} />}
        contentContainerStyle={{ paddingHorizontal: Spacing.lg, paddingBottom: 40 }}
        renderItem={({ item, index }) => (
          <StaggerItem index={index} delay={70}>
            <ScalePress>
              <TouchableOpacity style={s.card} activeOpacity={0.85} onPress={() => router.push(`/course/${item.targetId}`)}>
                <Image source={getAssetUrl(item.course?.thumbnailUrl, item.course?.updatedAt) || 'https://via.placeholder.com/100x70'} style={s.thumb} contentFit="cover" />
                <View style={s.cardBody}>
                  <Text style={s.cardTitle} numberOfLines={2}>{item.course?.name || 'Khóa học'}</Text>
                  <Text style={s.cardInstructor}>{item.course?.instructor?.user?.name || 'Giảng viên'}</Text>
                  <View style={s.ratingRow}>
                    <Ionicons name="star" size={12} color={Colors.star} />
                    <Text style={s.rating}>{Number(item.course?.averageRating || 0).toFixed(1)}</Text>
                    <Text style={s.dot}>•</Text>
                    <Text style={s.price}>{formatPrice(item.course?.price || 0)}</Text>
                  </View>
                </View>
                <TouchableOpacity onPress={() => handleRemove(item.targetId)} style={s.heartBtn}>
                  <Ionicons name="bookmark" size={22} color={Colors.primary} />
                </TouchableOpacity>
              </TouchableOpacity>
            </ScalePress>
          </StaggerItem>
        )}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="bookmark-outline" size={64} color={Colors.textMuted} />
            <Text style={s.emptyText}>Chưa có khóa học yêu thích</Text>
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
  thumb: { width: 100, height: 75 },
  cardBody: { flex: 1, padding: Spacing.sm, justifyContent: 'center' },
  cardTitle: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.text },
  cardInstructor: { fontSize: FontSize.xs, color: Colors.text, fontWeight: '700', marginTop: 2 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  rating: { fontSize: FontSize.xs, color: Colors.star, fontWeight: '700' },
  dot: { color: Colors.textMuted, fontSize: FontSize.xs },
  price: { fontSize: FontSize.sm, fontWeight: '800', color: Colors.primary },
  heartBtn: { justifyContent: 'center', paddingHorizontal: Spacing.sm },
  empty: { justifyContent: 'center', alignItems: 'center', paddingTop: 80, gap: Spacing.md },
  emptyText: { color: Colors.textMuted, fontSize: FontSize.md },
});

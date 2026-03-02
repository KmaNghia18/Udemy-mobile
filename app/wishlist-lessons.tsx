import React from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { Text } from 'react-native-paper';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useGetWishlistLessonsQuery, useToggleWishlistMutation } from '../src/features/wishlist/wishlistApi';
import { getAssetUrl } from '../src/constants/api';
import { Colors, Spacing, Radius, FontSize } from '../src/constants/theme';

export default function WishlistLessonsScreen() {
  const { data, isLoading, refetch } = useGetWishlistLessonsQuery();
  const [toggle] = useToggleWishlistMutation();
  const items = data?.data || [];

  const handleRemove = (lessonId: string) => {
    toggle({ targetType: 'lesson', targetId: lessonId });
  };

  return (
    <View style={s.container}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()}><Ionicons name="arrow-back" size={22} color={Colors.text} /></TouchableOpacity>
        <Text style={s.title}>📚 Bài học yêu thích ({items.length})</Text>
        <View style={{ width: 22 }} />
      </View>

      <FlatList
        data={items}
        keyExtractor={i => String(i.id)}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={Colors.primary} />}
        contentContainerStyle={{ paddingHorizontal: Spacing.lg, paddingBottom: 40 }}
        renderItem={({ item }) => {
          const lesson = (item as any).lesson;
          const course = lesson?.course;
          return (
            <TouchableOpacity style={s.card} activeOpacity={0.85}
              onPress={() => course && router.push(`/course/${course.id}`)}>
              {course?.thumbnailUrl && (
                <Image source={getAssetUrl(course.thumbnailUrl)} style={s.thumb} contentFit="cover" />
              )}
              <View style={s.cardBody}>
                <Text style={s.cardTitle} numberOfLines={2}>{lesson?.title || 'Bài học'}</Text>
                <Text style={s.courseName} numberOfLines={1}>📖 {course?.name || 'Khóa học'}</Text>
                {lesson?.videoSection ? <Text style={s.cardSection} numberOfLines={1}>Section: {lesson.videoSection}</Text> : null}
              </View>
              <TouchableOpacity onPress={() => handleRemove(item.targetId)} style={s.heartBtn}>
                <Ionicons name="bookmark" size={22} color={Colors.primary} />
              </TouchableOpacity>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="bookmark-outline" size={64} color={Colors.textMuted} />
            <Text style={s.emptyText}>Chưa có bài học yêu thích</Text>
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
  card: { flexDirection: 'row', backgroundColor: Colors.surface, borderRadius: Radius.md, overflow: 'hidden', marginBottom: Spacing.md, alignItems: 'center' },
  thumb: { width: 70, height: 55 },
  cardBody: { flex: 1, padding: Spacing.sm },
  cardTitle: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text },
  courseName: { fontSize: FontSize.xs, color: Colors.primary, fontWeight: '600', marginTop: 2 },
  cardSection: { fontSize: FontSize.xs, color: Colors.text, fontWeight: '700', marginTop: 1 },
  heartBtn: { paddingHorizontal: Spacing.sm },
  empty: { justifyContent: 'center', alignItems: 'center', paddingTop: 80, gap: Spacing.md },
  emptyText: { color: Colors.textMuted, fontSize: FontSize.md },
});


import React, { useMemo } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { Text } from 'react-native-paper';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useGetMyCoursesQuery } from '../../src/features/courses/courseApi';
import { useGetAllProgressQuery } from '../../src/features/progress/progressApi';
import { getAssetUrl } from '../../src/constants/api';
import { useAppSelector } from '../../src/store/store';
import { Colors, Spacing, Radius, FontSize } from '../../src/constants/theme';
import { StaggerItem, ScalePress, AnimatedProgress } from '../../src/components/Animated';

export default function MyCoursesScreen() {
  const isAuth = useAppSelector(s => s.auth.isAuthenticated);
  const { data, isLoading, refetch } = useGetMyCoursesQuery(undefined, { skip: !isAuth });
  const { data: progressData } = useGetAllProgressQuery(undefined, { skip: !isAuth });
  const courses = data?.data || [];
  const progressList = progressData?.data || [];
  // Convert array to map by courseId
  const progressMap = useMemo(() => {
    const map: Record<string, { progressPercent: number }> = {};
    progressList.forEach((p: any) => { map[p.courseId] = p; });
    return map;
  }, [progressList]);

  if (!isAuth) {
    return (
      <View style={styles.center}>
        <Ionicons name="lock-closed-outline" size={48} color={Colors.textMuted} />
        <Text style={styles.emptyText}>Đăng nhập để xem khóa học của bạn</Text>
        <TouchableOpacity onPress={() => router.push('/(auth)/login')} style={styles.loginBtn}>
          <Text style={styles.loginBtnText}>Đăng nhập</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerGrad}>
        <Text style={styles.title}>📚 Khóa học của tôi</Text>
      </View>
      <FlatList
        data={courses}
        keyExtractor={c => c.id}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={Colors.primary} />}
        contentContainerStyle={{ paddingBottom: 40 }}
        renderItem={({ item, index }) => (
          <StaggerItem index={index} delay={80}>
            <ScalePress>
              <TouchableOpacity style={styles.card} onPress={() => router.push(`/course/learn/${item.id}`)} activeOpacity={0.85}>
                <Image source={getAssetUrl(item.thumbnailUrl, item.updatedAt) || 'https://via.placeholder.com/120x80'} style={styles.thumb} contentFit="cover" />
                <View style={styles.cardBody}>
                  <Text style={styles.cardTitle} numberOfLines={2}>{item.name}</Text>
                  <Text style={styles.cardInstructor}>{item.instructor?.user?.name || 'Giảng viên'}</Text>
                  {(() => {
                    const p = progressMap[item.id];
                    const pct = p ? Math.round(p.progressPercent) : 0;
                    return (
                      <View style={styles.progressRow}>
                        <View style={{ flex: 1 }}>
                          <AnimatedProgress progress={pct} height={4} color={Colors.primary} backgroundColor={Colors.border} delay={index * 100 + 300} />
                        </View>
                        <Text style={styles.progressLabel}>{pct}%</Text>
                      </View>
                    );
                  })()}
                </View>
              </TouchableOpacity>
            </ScalePress>
          </StaggerItem>
        )}
        ListEmptyComponent={
          <View style={styles.center}>
            <Ionicons name="book-outline" size={48} color={Colors.textMuted} />
            <Text style={styles.emptyText}>Bạn chưa mua khóa học nào</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  title: { fontSize: FontSize.xl, fontWeight: '800', color: Colors.text },
  headerGrad: { paddingTop: Spacing.lg, paddingHorizontal: Spacing.lg, paddingBottom: Spacing.lg, marginBottom: Spacing.md, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background, gap: Spacing.md },
  emptyText: { color: Colors.textMuted, fontSize: FontSize.md },
  loginBtn: { backgroundColor: Colors.primary, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, borderRadius: Radius.lg },
  loginBtnText: { color: '#fff', fontWeight: '700' },
  card: { flexDirection: 'row', backgroundColor: Colors.surface, borderRadius: Radius.md, overflow: 'hidden', marginBottom: Spacing.md, marginHorizontal: Spacing.md },
  thumb: { width: 120, height: 85 },
  cardBody: { flex: 1, padding: Spacing.sm, justifyContent: 'center' },
  cardTitle: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.text, marginBottom: 2 },
  cardInstructor: { fontSize: FontSize.xs, color: Colors.text, fontWeight: '700', marginBottom: 6 },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  progressBg: { flex: 1, height: 4, backgroundColor: Colors.border, borderRadius: 2 },
  progressFill: { height: 4, backgroundColor: Colors.primary, borderRadius: 2 },
  progressLabel: { fontSize: FontSize.xs, color: Colors.textMuted, width: 28 },
});


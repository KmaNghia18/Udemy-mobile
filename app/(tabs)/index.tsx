import React, { useEffect, useState } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, ScrollView, RefreshControl, Dimensions, Animated, Pressable } from 'react-native';
import { FadeSection, ScalePress, StaggerItem, BounceIn } from '../../src/components/Animated';
import { Text } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useGetCoursesQuery, useGetCategoryTreeQuery, useGetInstructorsQuery, useGetMyCoursesQuery } from '../../src/features/courses/courseApi';
import { useGetActivePromotionsQuery } from '../../src/features/promotions/promotionApi';
import { useGetMeQuery } from '../../src/features/auth/authApi';
import { useAppSelector, useAppDispatch } from '../../src/store/store';
import { setUser } from '../../src/features/auth/authSlice';
import { storage } from '../../src/utils/storage';
import { setCredentials } from '../../src/features/auth/authSlice';
import CourseCard from '../../src/components/CourseCard';
import { Colors, Spacing, FontSize, Radius } from '../../src/constants/theme';
import { getAssetUrl } from '../../src/constants/api';
import { Image } from 'expo-image';

const { width } = Dimensions.get('window');

const CAT_EMOJI: Record<string, string> = {
  'Backend': '⚙️', 'Frontend': '🎨', 'Mobile': '📱', 'DevOps': '🚀',
  'Data Science': '📊', 'Computer Science': '💻', 'Web development': '🌐',
  'AI/ML': '🤖', 'Design': '🎭', '3D Design': '🎲', 'Business': '💼',
  'Marketing': '📣', 'Database': '🗄️', 'Security': '🔒', 'Cloud': '☁️',
  'Game Dev': '🎮', 'Blockchain': '⛓️', 'IoT': '📡',
};

function AnimatedPill({ children, onPress, style }: { children: React.ReactNode; onPress: () => void; style?: any }) {
  const scale = React.useRef(new Animated.Value(1)).current;
  const onPressIn = () => Animated.spring(scale, { toValue: 1.08, useNativeDriver: true, speed: 50, bounciness: 12 }).start();
  const onPressOut = () => Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 50, bounciness: 12 }).start();
  return (
    <Pressable onPress={onPress} onPressIn={onPressIn} onPressOut={onPressOut}>
      <Animated.View style={[style, { transform: [{ scale }] }]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}

export default function HomeScreen() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(s => s.auth.user);
  const isAuth = useAppSelector(s => s.auth.isAuthenticated);

  // Restore token on mount
  useEffect(() => {
    (async () => {
      const token = await storage.getToken();
      if (token && !isAuth) {
        dispatch(setCredentials({ accessToken: token }));
      }
    })();
  }, []);

  const { data: meData } = useGetMeQuery(undefined, { skip: !isAuth });
  useEffect(() => {
    if (meData?.data) dispatch(setUser(meData.data));
  }, [meData]);

  const { data: coursesData, isLoading, refetch } = useGetCoursesQuery({ limit: 100 });
  const { data: catData } = useGetCategoryTreeQuery();
  const { data: instrData } = useGetInstructorsQuery();
  const { data: myCoursesData } = useGetMyCoursesQuery(undefined, { skip: !isAuth });

  // Lọc bỏ khóa học đã mua
  const purchasedIds = new Set((myCoursesData?.data || []).map(c => c.id));
  const courses = (coursesData?.data?.courses || []).filter(c => !purchasedIds.has(c.id));
  const categories = catData?.data || [];
  const instructors = (instrData?.data || []).filter(i => i.approved).slice(0, 10);
  const { data: promoData } = useGetActivePromotionsQuery();
  const activePromos = promoData?.data || [];
  const topPromo = activePromos[0];

  // Countdown timer
  const [countdown, setCountdown] = useState({ d: 0, h: 0, m: 0, s: 0 });
  useEffect(() => {
    if (!topPromo) return;
    const tick = () => {
      const diff = new Date(topPromo.endsAt).getTime() - Date.now();
      if (diff <= 0) { setCountdown({ d: 0, h: 0, m: 0, s: 0 }); return; }
      setCountdown({
        d: Math.floor(diff / 86400000),
        h: Math.floor((diff % 86400000) / 3600000),
        m: Math.floor((diff % 3600000) / 60000),
        s: Math.floor((diff % 60000) / 1000),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [topPromo]);

  return (
    <ScrollView style={styles.container} refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={Colors.primary} />}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.push('/(tabs)/profile')}>
            {user?.avatarUrl ? (
              <Image source={getAssetUrl(user.avatarUrl)} style={styles.userAvatar} />
            ) : (
              <View style={styles.userAvatarPlaceholder}>
                <Ionicons name="person" size={20} color={Colors.textMuted} />
              </View>
            )}
          </TouchableOpacity>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.greeting}>Xin chào{user ? `, ${user.name}` : ''} 👋</Text>
            <Text style={styles.headerSub}>Hôm nay bạn muốn học gì?</Text>
          </View>
          <View style={styles.headerIcons}>
            <TouchableOpacity onPress={() => router.push('/cart')}>
              <Ionicons name="cart-outline" size={24} color={Colors.text} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/notifications')}>
              <Ionicons name="notifications-outline" size={24} color={Colors.text} />
            </TouchableOpacity>
          </View>
        </View>
        {/* Search bar */}
        <TouchableOpacity style={styles.searchBar} onPress={() => router.push('/(tabs)/search')}>
          <Ionicons name="search" size={18} color={Colors.textMuted} />
          <Text style={styles.searchText}>Tìm kiếm khóa học...</Text>
          <Ionicons name="options-outline" size={20} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Promotion Banner */}
      {topPromo && (
        <FadeSection delay={100}>
          <View style={styles.promoBanner}>
            <LinearGradient colors={['#1a1a2e', '#16213e', '#0f3460']} style={styles.promoBannerGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
              {/* Decorative circles */}
              <View style={[styles.promoCircle, { top: -20, right: -20, opacity: 0.08 }]} />
              <View style={[styles.promoCircle, { bottom: -30, left: -10, opacity: 0.05, width: 80, height: 80 }]} />

              <View style={styles.promoTopRow}>
                <BounceIn delay={300}>
                  <View style={styles.promoDiscountBadge}>
                    <Text style={styles.promoDiscountText}>-{Number(topPromo.discountPercent)}%</Text>
                  </View>
                </BounceIn>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.promoName}>✨ {topPromo.name}</Text>
                  <Text style={styles.promoDesc}>Giảm giá {topPromo.scope === 'all' ? 'toàn bộ khóa học' : 'các khóa học chọn lọc'}</Text>
                </View>
              </View>

              <View style={styles.promoBottomRow}>
                <Text style={styles.promoCountdownLabel}>⏰ Kết thúc sau</Text>
                <View style={styles.promoTimerRow}>
                  {[{ v: countdown.d, l: 'Ngày' }, { v: countdown.h, l: 'Giờ' }, { v: countdown.m, l: 'Phút' }, { v: countdown.s, l: 'Giây' }].map((t, i) => (
                    <View key={i} style={styles.promoTimerBox}>
                      <Text style={styles.promoTimerNum}>{String(t.v).padStart(2, '0')}</Text>
                      <Text style={styles.promoTimerLabel}>{t.l}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </LinearGradient>
          </View>
        </FadeSection>
      )}

      {/* Featured Instructors */}
      {instructors.length > 0 && (
        <FadeSection delay={200}>
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Giảng viên nổi bật</Text>
              <TouchableOpacity onPress={() => router.push('/instructors')}>
                <Text style={styles.seeAll}>Xem tất cả</Text>
              </TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: Spacing.sm }}>
              {instructors.map((inst, idx) => (
                <StaggerItem key={inst.id} index={idx} delay={80}>
                  <ScalePress>
                    <TouchableOpacity style={styles.instructorItem} onPress={() => router.push(`/instructor/${inst.id}`)}>
                      <Image
                        source={getAssetUrl(inst.user?.avatarUrl) || require('../../assets/images/icon.png')}
                        style={styles.instructorAvatar}
                        cachePolicy="none"
                      />
                      <Text style={styles.instructorName} numberOfLines={1}>{inst.user?.name || 'Giảng viên'}</Text>
                    </TouchableOpacity>
                  </ScalePress>
                </StaggerItem>
              ))}
            </ScrollView>
          </View>
        </FadeSection>
      )}

      {/* Categories */}
      <FadeSection delay={300}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Danh mục</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: Spacing.sm }}>
            {categories.map(cat => (
              <AnimatedPill
                key={cat.id}
                style={styles.catPill}
                onPress={() => router.push({ pathname: '/(tabs)/search', params: { categoryId: cat.id, categoryName: cat.name } })}
              >
                <Text style={styles.catPillEmoji}>{CAT_EMOJI[cat.name] || '📚'}</Text>
                <Text style={styles.catPillText}>{cat.name}</Text>
              </AnimatedPill>
            ))}
          </ScrollView>
        </View>
      </FadeSection>

      {/* Popular Courses */}
      <FadeSection delay={400}>
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Khóa học nổi bật</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/search')}>
              <Text style={styles.seeAll}>Xem tất cả</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={courses.slice(0, 10)}
            keyExtractor={c => c.id}
            numColumns={2}
            columnWrapperStyle={{ gap: Spacing.md }}
            scrollEnabled={false}
            renderItem={({ item, index }) => (
              <StaggerItem index={index} delay={60}>
                <ScalePress>
                  <CourseCard course={item} />
                </ScalePress>
              </StaggerItem>
            )}
            ListEmptyComponent={<Text style={styles.empty}>Chưa có khóa học nào</Text>}
          />
        </View>
      </FadeSection>

      {/* Login prompt if not auth */}
      {!isAuth && (
        <FadeSection delay={500}>
          <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
            <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={styles.loginBanner}>
              <Text style={styles.loginBannerText}>🎓 Đăng nhập để mua và học khóa học</Text>
            </LinearGradient>
          </TouchableOpacity>
        </FadeSection>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: Spacing.xl, paddingBottom: Spacing.md, paddingHorizontal: Spacing.lg, backgroundColor: '#fff' },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.base },
  greeting: { fontSize: FontSize.xl, fontWeight: '800', color: Colors.text },
  headerSub: { fontSize: FontSize.md, color: Colors.textSecondary, marginTop: 2 },
  headerIcons: { flexDirection: 'row', gap: Spacing.base },
  searchBar: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, backgroundColor: '#f2f3f7', paddingHorizontal: Spacing.base, paddingVertical: Spacing.md, borderRadius: Radius.lg },
  searchText: { flex: 1, color: Colors.textMuted, fontSize: FontSize.md },
  section: { marginTop: Spacing.md, paddingHorizontal: Spacing.lg },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.text },
  seeAll: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: '700' },
  chip: { marginRight: Spacing.sm, borderColor: Colors.border, backgroundColor: Colors.surfaceLight },
  catPill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#fff', borderRadius: 24, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8, borderWidth: 1.5, borderColor: '#e8e8ef', elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 2 },
  catPillEmoji: { fontSize: 16 },
  catPillText: { fontSize: FontSize.xs, fontWeight: '600', color: Colors.text },
  empty: { color: Colors.textMuted, textAlign: 'center', paddingVertical: Spacing.xl },
  loginBanner: { marginHorizontal: Spacing.lg, marginTop: Spacing.lg, padding: Spacing.base, borderRadius: Radius.md, alignItems: 'center' },
  loginBannerText: { color: '#fff', fontWeight: '700', fontSize: FontSize.md },
  instructorItem: { alignItems: 'center', marginRight: Spacing.sm, width: 70 },
  instructorAvatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: Colors.border },
  instructorName: { fontSize: FontSize.xs, color: Colors.text, fontWeight: '700', marginTop: 4, textAlign: 'center' },
  userAvatar: { width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: '#e8e8ef' },
  userAvatarPlaceholder: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#f2f3f7', alignItems: 'center', justifyContent: 'center' },
  // Promotion banner
  promoBanner: { marginHorizontal: Spacing.lg, marginTop: Spacing.xs, borderRadius: 16, overflow: 'hidden', elevation: 6, shadowColor: '#0f3460', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
  promoBannerGradient: { padding: Spacing.base, position: 'relative' },
  promoCircle: { position: 'absolute', width: 60, height: 60, borderRadius: 40, backgroundColor: '#fff' },
  promoTopRow: { flexDirection: 'row', alignItems: 'center' },
  promoDiscountBadge: { backgroundColor: '#e94560', width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-6deg' }] },
  promoDiscountText: { color: '#fff', fontSize: 18, fontWeight: '900' },
  promoName: { color: '#fff', fontSize: FontSize.lg, fontWeight: '800' },
  promoDesc: { color: 'rgba(255,255,255,0.7)', fontSize: FontSize.xs, marginTop: 2 },
  promoBottomRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: Spacing.md, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)', paddingTop: Spacing.sm },
  promoCountdownLabel: { color: 'rgba(255,255,255,0.7)', fontSize: FontSize.xs },
  promoTimerRow: { flexDirection: 'row', gap: 6 },
  promoTimerBox: { backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, alignItems: 'center', minWidth: 42 },
  promoTimerNum: { color: '#fff', fontSize: FontSize.md, fontWeight: '900' },
  promoTimerLabel: { color: 'rgba(255,255,255,0.6)', fontSize: 9 },
});


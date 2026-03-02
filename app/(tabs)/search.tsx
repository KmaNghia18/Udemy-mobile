import React, { useState, useMemo, useCallback } from 'react';
import { View, StyleSheet, FlatList, TextInput, TouchableOpacity, Modal, ScrollView, Animated, Pressable, ActivityIndicator } from 'react-native';
import { Text } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useGetCoursesQuery, useGetCategoryTreeQuery, useGetMyCoursesQuery } from '../../src/features/courses/courseApi';
import { useAppSelector } from '../../src/store/store';
import CourseCard from '../../src/components/CourseCard';
import { Colors, Spacing, Radius, FontSize } from '../../src/constants/theme';

const LEVELS = ['beginner', 'intermediate', 'advanced'];
const LEVEL_LABELS: Record<string, string> = { beginner: 'Cơ bản', intermediate: 'Trung cấp', advanced: 'Nâng cao' };
const PRICE_OPTIONS = [
  { key: 'all', label: 'Tất cả' },
  { key: 'free', label: 'Miễn phí' },
  { key: 'paid', label: 'Có phí' },
];
const SORT_OPTIONS = [
  { key: 'newest', label: 'Mới nhất' },
  { key: 'price_asc', label: 'Giá thấp → cao' },
  { key: 'price_desc', label: 'Giá cao → thấp' },
  { key: 'rating', label: 'Đánh giá cao' },
];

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

export default function SearchScreen() {
  const params = useLocalSearchParams<{ categoryId?: string; categoryName?: string }>();
  const [search, setSearch] = useState('');
  const [selectedParent, setSelectedParent] = useState<string | null>(null);
  const [selectedCat, setSelectedCat] = useState<string | null>(params.categoryId || null);
  const [showFilter, setShowFilter] = useState(false);

  // Filter states
  const [filterLevel, setFilterLevel] = useState<string | null>(null);
  const [filterPrice, setFilterPrice] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [displayCount, setDisplayCount] = useState(10);

  const { data: coursesData, isLoading } = useGetCoursesQuery({ search: search.trim() || undefined, categoryId: selectedCat || undefined, limit: 100 });
  const { data: catTreeData } = useGetCategoryTreeQuery();
  const isAuth = useAppSelector(s => s.auth.isAuthenticated);
  const { data: myCoursesData } = useGetMyCoursesQuery(undefined, { skip: !isAuth });

  const parentCategories = catTreeData?.data || [];
  const selectedParentObj = parentCategories.find(c => c.id === selectedParent);
  const childCategories = selectedParentObj?.children || [];

  // Lọc bỏ khóa đã mua
  const purchasedIds = new Set((myCoursesData?.data || []).map(c => c.id));
  const rawCourses = (coursesData?.data?.courses || []).filter(c => !purchasedIds.has(c.id));

  // Apply client-side filters
  const courses = useMemo(() => {
    let filtered = [...rawCourses];
    if (filterLevel) filtered = filtered.filter(c => c.level === filterLevel);
    if (filterPrice === 'free') filtered = filtered.filter(c => c.isFree || Number(c.finalPrice ?? c.price) === 0);
    if (filterPrice === 'paid') filtered = filtered.filter(c => !c.isFree && Number(c.finalPrice ?? c.price) > 0);
    if (sortBy === 'price_asc') filtered.sort((a, b) => Number(a.finalPrice ?? a.price) - Number(b.finalPrice ?? b.price));
    if (sortBy === 'price_desc') filtered.sort((a, b) => Number(b.finalPrice ?? b.price) - Number(a.finalPrice ?? a.price));
    if (sortBy === 'rating') filtered.sort((a, b) => Number(b.averageRating) - Number(a.averageRating));
    if (sortBy === 'newest') filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return filtered;
  }, [rawCourses, filterLevel, filterPrice, sortBy]);

  // Phân trang client-side
  const displayedCourses = useMemo(() => courses.slice(0, displayCount), [courses, displayCount]);
  const hasMore = displayCount < courses.length;
  const loadMore = useCallback(() => { if (hasMore) setDisplayCount(prev => prev + 10); }, [hasMore]);

  const activeFilterCount = (filterLevel ? 1 : 0) + (filterPrice !== 'all' ? 1 : 0) + (sortBy !== 'newest' ? 1 : 0) + (selectedCat ? 1 : 0);

  const resetFilters = () => { setFilterLevel(null); setFilterPrice('all'); setSortBy('newest'); setSelectedCat(null); setSelectedParent(null); setDisplayCount(10); };

  const handleSelectParent = (parentId: string | null) => {
    if (!parentId) {
      // "Tất cả"
      setSelectedParent(null);
      setSelectedCat(null);
      return;
    }
    if (selectedParent === parentId) {
      // Deselect
      setSelectedParent(null);
      setSelectedCat(null);
    } else {
      setSelectedParent(parentId);
      // Select parent category for filtering, children will show below
      setSelectedCat(parentId);
    }
  };

  const handleSelectChild = (childId: string) => {
    if (selectedCat === childId) {
      // Deselect child → go back to parent filter
      setSelectedCat(selectedParent);
    } else {
      setSelectedCat(childId);
    }
  };

  // Category filter in modal
  const [modalExpandedParent, setModalExpandedParent] = useState<string | null>(null);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Tìm kiếm</Text>
        <View style={styles.searchRow}>
          <Ionicons name="search" size={18} color={Colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm khóa học, giảng viên..."
            placeholderTextColor={Colors.textMuted}
            value={search}
            onChangeText={setSearch}
            autoCapitalize="none"
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={18} color={Colors.textMuted} />
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={() => setShowFilter(true)} style={{ marginLeft: 4 }}>
            <Ionicons name="options-outline" size={20} color={Colors.primary} />
            {activeFilterCount > 0 && (
              <View style={styles.badge}><Text style={styles.badgeText}>{activeFilterCount}</Text></View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={displayedCourses}
        keyExtractor={c => c.id}
        numColumns={2}
        columnWrapperStyle={{ gap: Spacing.md, paddingHorizontal: Spacing.lg }}
        contentContainerStyle={{ paddingBottom: 40 }}
        initialNumToRender={10}
        maxToRenderPerBatch={6}
        windowSize={5}
        onEndReached={loadMore}
        onEndReachedThreshold={0.3}
        ListHeaderComponent={
          <View>
            {/* Parent categories */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ paddingTop: Spacing.sm, paddingHorizontal: Spacing.lg }}
            >
              <AnimatedPill
                style={[styles.catPill, !selectedParent && !selectedCat && styles.catPillActive]}
                onPress={() => { handleSelectParent(null); setDisplayCount(10); }}
              >
                {!selectedParent && !selectedCat && <Ionicons name="checkmark" size={14} color="#fff" />}
                <Text style={[styles.catPillText, !selectedParent && !selectedCat && styles.catPillTextActive]}>Tất cả</Text>
              </AnimatedPill>
              {parentCategories.map(cat => (
                <AnimatedPill
                  key={cat.id}
                  style={[styles.catPill, selectedParent === cat.id && styles.catPillActive]}
                  onPress={() => { handleSelectParent(cat.id); setDisplayCount(10); }}
                >
                  <Text style={styles.catPillEmoji}>{CAT_EMOJI[cat.name] || '📚'}</Text>
                  <Text style={[styles.catPillText, selectedParent === cat.id && styles.catPillTextActive]}>{cat.name}</Text>
                  {(cat.children?.length ?? 0) > 0 && (
                    <Ionicons
                      name={selectedParent === cat.id ? 'chevron-up' : 'chevron-down'}
                      size={12}
                      color={selectedParent === cat.id ? '#fff' : Colors.textMuted}
                    />
                  )}
                </AnimatedPill>
              ))}
            </ScrollView>

            {/* Children categories — show when parent is selected */}
            {selectedParent && childCategories.length > 0 && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ paddingHorizontal: Spacing.lg, marginTop: 6 }}
              >
                <AnimatedPill
                  style={[styles.subPill, selectedCat === selectedParent && styles.subPillActive]}
                  onPress={() => { setSelectedCat(selectedParent); setDisplayCount(10); }}
                >
                  <Text style={[styles.subPillText, selectedCat === selectedParent && styles.subPillTextActive]}>Tất cả</Text>
                </AnimatedPill>
                {childCategories.map(child => (
                  <AnimatedPill
                    key={child.id}
                    style={[styles.subPill, selectedCat === child.id && styles.subPillActive]}
                    onPress={() => { handleSelectChild(child.id); setDisplayCount(10); }}
                  >
                    <Text style={[styles.subPillText, selectedCat === child.id && styles.subPillTextActive]}>
                      {child.name}
                    </Text>
                  </AnimatedPill>
                ))}
              </ScrollView>
            )}

            {/* Result count */}
            <View style={{ paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm }}>
              <Text style={{ fontSize: FontSize.sm, color: Colors.textSecondary }}>
                {isLoading ? 'Đang tìm...' : `${courses.length} kết quả`}
                {selectedParentObj && ` trong "${selectedParentObj.name}"`}
              </Text>
            </View>
          </View>
        }
        renderItem={({ item }) => <CourseCard course={item} />}
        ListEmptyComponent={
          <Text style={styles.empty}>{isLoading ? 'Đang tải...' : 'Không tìm thấy khóa học'}</Text>
        }
        ListFooterComponent={hasMore ? (
          <View style={{ paddingVertical: 16, alignItems: 'center' }}>
            <ActivityIndicator size="small" color={Colors.primary} />
          </View>
        ) : null}
      />

      {/* Filter Modal */}
      <Modal visible={showFilter} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Tìm kiếm nâng cao</Text>
              <TouchableOpacity onPress={() => setShowFilter(false)}>
                <Ionicons name="close" size={24} color={Colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Category filter in modal */}
              <Text style={styles.filterLabel}>Danh mục</Text>
              <View style={styles.filterRow}>
                <TouchableOpacity
                  style={[styles.filterChip, !selectedCat && styles.filterChipActive]}
                  onPress={() => { setSelectedCat(null); setSelectedParent(null); setModalExpandedParent(null); }}
                >
                  <Text style={[styles.filterChipText, !selectedCat && styles.filterChipTextActive]}>Tất cả</Text>
                </TouchableOpacity>
                {parentCategories.map(parent => {
                  const isParentSelected = selectedParent === parent.id || selectedCat === parent.id;
                  const isExpanded = modalExpandedParent === parent.id;
                  const hasChildren = (parent.children?.length ?? 0) > 0;
                  return (
                    <View key={parent.id}>
                      <TouchableOpacity
                        style={[styles.filterChip, isParentSelected && styles.filterChipActive, { flexDirection: 'row', alignItems: 'center', gap: 4 }]}
                        onPress={() => {
                          if (hasChildren) {
                            setModalExpandedParent(isExpanded ? null : parent.id);
                          }
                          setSelectedParent(parent.id);
                          setSelectedCat(parent.id);
                        }}
                      >
                        <Text style={styles.catPillEmoji}>{CAT_EMOJI[parent.name] || '📚'}</Text>
                        <Text style={[styles.filterChipText, isParentSelected && styles.filterChipTextActive]}>{parent.name}</Text>
                        {hasChildren && (
                          <Ionicons name={isExpanded ? 'chevron-up' : 'chevron-down'} size={12} color={isParentSelected ? '#fff' : Colors.textMuted} />
                        )}
                      </TouchableOpacity>
                    </View>
                  );
                })}
              </View>

              {/* Children of expanded parent in modal */}
              {modalExpandedParent && (parentCategories.find(p => p.id === modalExpandedParent)?.children?.length ?? 0) > 0 && (
                <View style={styles.childRow}>
                  {parentCategories.find(p => p.id === modalExpandedParent)?.children?.map(child => (
                    <TouchableOpacity
                      key={child.id}
                      style={[styles.childChip, selectedCat === child.id && styles.childChipActive]}
                      onPress={() => { setSelectedCat(child.id); setSelectedParent(modalExpandedParent); }}
                    >
                      <Text style={[styles.childChipText, selectedCat === child.id && styles.childChipTextActive]}>
                        {child.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {/* Level */}
              <Text style={styles.filterLabel}>Trình độ</Text>
              <View style={styles.filterRow}>
                <TouchableOpacity
                  style={[styles.filterChip, !filterLevel && styles.filterChipActive]}
                  onPress={() => setFilterLevel(null)}
                >
                  <Text style={[styles.filterChipText, !filterLevel && styles.filterChipTextActive]}>Tất cả</Text>
                </TouchableOpacity>
                {LEVELS.map(l => (
                  <TouchableOpacity
                    key={l}
                    style={[styles.filterChip, filterLevel === l && styles.filterChipActive]}
                    onPress={() => setFilterLevel(filterLevel === l ? null : l)}
                  >
                    <Text style={[styles.filterChipText, filterLevel === l && styles.filterChipTextActive]}>
                      {LEVEL_LABELS[l]}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Price */}
              <Text style={styles.filterLabel}>Giá</Text>
              <View style={styles.filterRow}>
                {PRICE_OPTIONS.map(p => (
                  <TouchableOpacity
                    key={p.key}
                    style={[styles.filterChip, filterPrice === p.key && styles.filterChipActive]}
                    onPress={() => setFilterPrice(p.key)}
                  >
                    <Text style={[styles.filterChipText, filterPrice === p.key && styles.filterChipTextActive]}>
                      {p.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Sort */}
              <Text style={styles.filterLabel}>Sắp xếp theo</Text>
              <View style={styles.filterRow}>
                {SORT_OPTIONS.map(s => (
                  <TouchableOpacity
                    key={s.key}
                    style={[styles.filterChip, sortBy === s.key && styles.filterChipActive]}
                    onPress={() => setSortBy(s.key)}
                  >
                    <Text style={[styles.filterChipText, sortBy === s.key && styles.filterChipTextActive]}>
                      {s.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.resetBtn} onPress={resetFilters}>
                <Text style={styles.resetText}>Đặt lại</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.applyBtn} onPress={() => setShowFilter(false)}>
                <Text style={styles.applyText}>Áp dụng</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: Spacing.xl, paddingHorizontal: Spacing.lg, paddingBottom: Spacing.md, backgroundColor: '#fff' },
  title: { fontSize: FontSize.xl, fontWeight: '800', color: Colors.text, marginBottom: Spacing.md },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, backgroundColor: '#f2f3f7', borderRadius: Radius.lg, paddingHorizontal: Spacing.base, paddingVertical: 4 },
  searchInput: { flex: 1, color: Colors.text, fontSize: FontSize.md },
  badge: { position: 'absolute', top: -6, right: -8, backgroundColor: Colors.error, borderRadius: 8, width: 16, height: 16, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  // Parent category pills
  catPill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#fff', borderRadius: 24, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8, borderWidth: 1.5, borderColor: '#e8e8ef', elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 2 },
  catPillActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  catPillEmoji: { fontSize: 14 },
  catPillText: { fontSize: FontSize.xs, fontWeight: '600', color: Colors.text },
  catPillTextActive: { color: '#fff' },
  // Children sub-pills
  subPill: { paddingHorizontal: 12, paddingVertical: 6, marginRight: 6, borderRadius: 16, backgroundColor: '#f0f1f5', borderWidth: 1, borderColor: '#e0e1e8' },
  subPillActive: { backgroundColor: Colors.primaryLight || '#e8ecff', borderColor: Colors.primary },
  subPillText: { fontSize: FontSize.xs, color: Colors.textSecondary, fontWeight: '500' },
  subPillTextActive: { color: Colors.primary, fontWeight: '700' },
  empty: { color: Colors.textMuted, textAlign: 'center', paddingVertical: 60 },
  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.background, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: Spacing.lg, maxHeight: '80%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.lg },
  modalTitle: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.text },
  filterLabel: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text, marginTop: Spacing.md, marginBottom: Spacing.sm },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  filterChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: Colors.surfaceLight, borderWidth: 1, borderColor: Colors.border },
  filterChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterChipText: { fontSize: FontSize.sm, color: Colors.text, fontWeight: '500' },
  filterChipTextActive: { color: '#fff' },
  // Children chips in modal
  childRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8, paddingLeft: 8, borderLeftWidth: 2, borderLeftColor: Colors.primary },
  childChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14, backgroundColor: '#f5f6fa', borderWidth: 1, borderColor: '#e8e9f0' },
  childChipActive: { backgroundColor: Colors.primaryLight || '#e8ecff', borderColor: Colors.primary },
  childChipText: { fontSize: FontSize.xs, color: Colors.textSecondary, fontWeight: '500' },
  childChipTextActive: { color: Colors.primary, fontWeight: '700' },
  modalActions: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.lg },
  resetBtn: { flex: 1, paddingVertical: 12, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.border, alignItems: 'center' },
  resetText: { fontSize: FontSize.md, fontWeight: '600', color: Colors.textSecondary },
  applyBtn: { flex: 2, paddingVertical: 12, borderRadius: Radius.md, backgroundColor: Colors.primary, alignItems: 'center' },
  applyText: { fontSize: FontSize.md, fontWeight: '700', color: '#fff' },
});

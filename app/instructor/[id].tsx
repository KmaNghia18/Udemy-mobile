import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, FlatList, TextInput, useWindowDimensions } from 'react-native';
import { Text, Avatar, Divider } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, router } from 'expo-router';
import { getAssetUrl } from '../../src/constants/api';
import { useGetCoursesQuery } from '../../src/features/courses/courseApi';
import { useCreateConversationMutation } from '../../src/features/chat/chatApi';
import { useGetInstructorReviewsQuery, useCreateInstructorReviewMutation } from '../../src/features/reviews/reviewApi';
import { useReplyInstructorReviewMutation } from '../../src/features/reviews/reviewReplyApi';
import { useAppSelector } from '../../src/store/store';
import CourseCard from '../../src/components/CourseCard';
import { Colors, Spacing, Radius, FontSize } from '../../src/constants/theme';
import { timeAgo } from '../../src/utils/format';
import Toast from 'react-native-toast-message';

const TABS = ['Khóa học', 'Đánh giá', 'Học viên'] as const;

export default function InstructorProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const isAuth = useAppSelector(s => s.auth.isAuthenticated);
  const { data: coursesData } = useGetCoursesQuery();
  const { data: reviewData } = useGetInstructorReviewsQuery(id!);
  const [createConv, { isLoading: creating }] = useCreateConversationMutation();
  const [activeTab, setActiveTab] = useState(0);

  const courses = (coursesData?.data?.courses || []).filter(c => c.instructorId === id);
  const instructor = courses[0]?.instructor;
  const reviews = reviewData?.data?.reviews || [];
  const totalStudents = courses.reduce((sum, c) => sum + (c.purchased || 0), 0);

  const handleChat = async () => {
    if (!isAuth) { router.push('/(auth)/login'); return; }
    try {
      const res = await createConv({ instructorId: id! }).unwrap();
      router.push(`/chat/${res.data.id}`);
    } catch (err: any) {
      Toast.show({ type: 'error', text1: err?.data?.message || 'Không thể tạo cuộc hội thoại' });
    }
  };

  return (
    <ScrollView style={s.container}>
      {/* Header */}
      <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Avatar.Image size={80} source={getAssetUrl(instructor?.user?.avatarUrl) ? { uri: getAssetUrl(instructor?.user?.avatarUrl)!, cache: 'reload' } : require('../../assets/images/icon.png')} />
        <Text style={s.name}>{instructor?.user?.name || 'Giảng viên'}</Text>
        {instructor?.bio && <Text style={s.bio}>{instructor.bio}</Text>}

        {/* Stats */}
        <View style={s.statsRow}>
          <View style={s.stat}>
            <Text style={s.statNum}>{courses.length}</Text>
            <Text style={s.statLabel}>Khóa học</Text>
          </View>
          <View style={s.stat}>
            <Text style={s.statNum}>{totalStudents}</Text>
            <Text style={s.statLabel}>Học viên</Text>
          </View>
          <View style={s.stat}>
            <Text style={s.statNum}>{reviews.length}</Text>
            <Text style={s.statLabel}>Đánh giá</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Chat button */}
      <TouchableOpacity onPress={handleChat} disabled={creating} activeOpacity={0.8} style={{ paddingHorizontal: Spacing.lg, marginTop: Spacing.lg }}>
        <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={s.chatBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
          <Ionicons name="chatbubbles-outline" size={18} color="#fff" />
          <Text style={s.chatBtnText}>{creating ? 'Đang tạo...' : 'Nhắn tin cho giảng viên'}</Text>
        </LinearGradient>
      </TouchableOpacity>

      {/* Tabs */}
      <View style={s.tabBar}>
        {TABS.map((tab, i) => (
          <TouchableOpacity key={tab} style={[s.tab, activeTab === i && s.tabActive]} onPress={() => setActiveTab(i)}>
            <Text style={[s.tabText, activeTab === i && s.tabTextActive]}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Tab content */}
      {activeTab === 0 && (
        <View style={s.section}>
          <FlatList
            data={courses}
            keyExtractor={c => c.id}
            numColumns={2}
            columnWrapperStyle={{ gap: Spacing.md }}
            scrollEnabled={false}
            renderItem={({ item }) => <CourseCard course={item} />}
            ListEmptyComponent={<Text style={s.empty}>Chưa có khóa học nào</Text>}
          />
        </View>
      )}

      {activeTab === 1 && (
        <InstructorReviewSection instructorId={id!} isAuth={isAuth} reviews={reviews} />
      )}

      {activeTab === 2 && (
        <View style={s.section}>
          {totalStudents > 0 ? (
            <View>
              <Text style={{ color: Colors.text, fontSize: FontSize.md, marginBottom: Spacing.md }}>
                Tổng cộng <Text style={{ fontWeight: '800', color: Colors.primary }}>{totalStudents}</Text> học viên đã đăng ký các khóa học
              </Text>
              {courses.filter(c => c.purchased > 0).map(c => (
                <View key={c.id} style={s.studentRow}>
                  <Ionicons name="people" size={18} color={Colors.primary} />
                  <Text style={s.studentCourse} numberOfLines={1}>{c.name}</Text>
                  <Text style={s.studentCount}>{c.purchased} học viên</Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={s.empty}>Chưa có học viên nào</Text>
          )}
        </View>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

// ─── Star Rating ────────────────────────────────────────────────────────────
function StarRating({ rating, onChange, size = 22 }: { rating: number; onChange?: (n: number) => void; size?: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 2 }}>
      {[1, 2, 3, 4, 5].map(n => (
        <TouchableOpacity key={n} onPress={() => onChange?.(n)} disabled={!onChange} activeOpacity={0.7}>
          <Ionicons name={n <= rating ? 'star' : 'star-outline'} size={size} color={Colors.star} />
        </TouchableOpacity>
      ))}
    </View>
  );
}

// ─── Instructor Review Section ──────────────────────────────────────────────
function InstructorReviewSection({ instructorId, isAuth, reviews }: { instructorId: string; isAuth: boolean; reviews: any[] }) {
  const [createReview, { isLoading: posting }] = useCreateInstructorReviewMutation();
  const [replyReview, { isLoading: replying }] = useReplyInstructorReviewMutation();
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  const handleSubmit = async () => {
    if (!comment.trim()) { Toast.show({ type: 'error', text1: 'Vui lòng nhập nhận xét' }); return; }
    try {
      await createReview({ instructorId, rating, comment: comment.trim() }).unwrap();
      Toast.show({ type: 'success', text1: 'Đã gửi đánh giá!' });
      setShowForm(false); setComment(''); setRating(5);
    } catch (err: any) {
      Toast.show({ type: 'error', text1: err?.data?.message || 'Lỗi gửi đánh giá' });
    }
  };

  const handleReply = async (reviewId: string) => {
    if (!replyText.trim()) return;
    try {
      await replyReview({ instructorId, reviewId, comment: replyText.trim() }).unwrap();
      Toast.show({ type: 'success', text1: 'Đã gửi phản hồi!' });
      setReplyingTo(null); setReplyText('');
    } catch (err: any) {
      Toast.show({ type: 'error', text1: err?.data?.message || 'Lỗi gửi phản hồi' });
    }
  };

  return (
    <View style={s.section}>
      {isAuth && !showForm && (
        <TouchableOpacity onPress={() => setShowForm(true)} style={rs.writeBtn}>
          <Ionicons name="create-outline" size={16} color={Colors.primary} />
          <Text style={rs.writeBtnText}>Viết đánh giá</Text>
        </TouchableOpacity>
      )}

      {showForm && (
        <View style={rs.form}>
          <Text style={rs.formLabel}>Đánh giá của bạn</Text>
          <StarRating rating={rating} onChange={setRating} size={28} />
          <TextInput style={rs.formInput} placeholder="Nhận xét..." placeholderTextColor={Colors.textMuted}
            value={comment} onChangeText={setComment} multiline numberOfLines={3} />
          <View style={rs.formBtns}>
            <TouchableOpacity onPress={() => setShowForm(false)}><Text style={{ color: Colors.textMuted, fontWeight: '600' }}>Hủy</Text></TouchableOpacity>
            <TouchableOpacity onPress={handleSubmit} disabled={posting}>
              <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={rs.sendBtn}>
                <Text style={rs.sendText}>{posting ? 'Đang gửi...' : 'Gửi'}</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {reviews.map(r => (
        <View key={r.id} style={rs.item}>
          <Avatar.Image size={32} source={getAssetUrl(r.reviewer?.avatarUrl) ? { uri: getAssetUrl(r.reviewer?.avatarUrl)! } : require('../../assets/images/icon.png')} />
          <View style={{ flex: 1 }}>
            <View style={rs.itemHeader}>
              <Text style={rs.userName}>{r.reviewer?.name || 'Người dùng'}</Text>
              <Text style={rs.time}>{timeAgo(r.createdAt)}</Text>
            </View>
            <StarRating rating={r.rating} size={12} />
            <Text style={rs.comment}>{r.comment}</Text>
            {r.reply && (
              <View style={rs.replyBox}>
                <Text style={rs.replyLabel}>↩ Phản hồi từ giảng viên</Text>
                <Text style={rs.replyText}>{r.reply.comment}</Text>
              </View>
            )}
            {!r.reply && isAuth && (
              replyingTo === r.id ? (
                <View style={rs.replyForm}>
                  <TextInput style={rs.replyInput} placeholder="Nhập phản hồi..."
                    placeholderTextColor={Colors.textMuted} value={replyText}
                    onChangeText={setReplyText} multiline />
                  <View style={{ flexDirection: 'row', gap: Spacing.sm, justifyContent: 'flex-end' }}>
                    <TouchableOpacity onPress={() => { setReplyingTo(null); setReplyText(''); }}>
                      <Text style={{ color: Colors.textMuted, fontSize: FontSize.xs }}>Hủy</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleReply(r.id)} disabled={replying}>
                      <Text style={{ color: Colors.primary, fontWeight: '700', fontSize: FontSize.xs }}>
                        {replying ? 'Đang gửi...' : 'Gửi phản hồi'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <TouchableOpacity onPress={() => setReplyingTo(r.id)} style={rs.replyBtn}>
                  <Ionicons name="chatbubble-outline" size={12} color={Colors.primary} />
                  <Text style={rs.replyBtnText}>Phản hồi</Text>
                </TouchableOpacity>
              )
            )}
          </View>
        </View>
      ))}

      {reviews.length === 0 && (
        <Text style={{ color: Colors.textMuted, textAlign: 'center', paddingVertical: Spacing.lg }}>Chưa có đánh giá nào</Text>
      )}
    </View>
  );
}

const rs = StyleSheet.create({
  writeBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: Colors.surfaceLight, paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md, borderRadius: Radius.md, alignSelf: 'flex-start', marginBottom: Spacing.md },
  writeBtnText: { color: Colors.primary, fontWeight: '600', fontSize: FontSize.sm },
  form: { backgroundColor: Colors.surface, borderRadius: Radius.md, padding: Spacing.base, marginBottom: Spacing.lg, gap: Spacing.sm },
  formLabel: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.text },
  formInput: { backgroundColor: Colors.inputBg, borderRadius: Radius.md, padding: Spacing.md, color: Colors.text, fontSize: FontSize.md, borderWidth: 1, borderColor: Colors.border, textAlignVertical: 'top', minHeight: 60 },
  formBtns: { flexDirection: 'row', justifyContent: 'flex-end', gap: Spacing.md, alignItems: 'center' },
  sendBtn: { paddingVertical: Spacing.sm, paddingHorizontal: Spacing.lg, borderRadius: Radius.md },
  sendText: { color: '#fff', fontWeight: '700', fontSize: FontSize.sm },
  item: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.sm, paddingBottom: Spacing.sm, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  itemHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  userName: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.text },
  time: { fontSize: FontSize.xs, color: Colors.textMuted },
  comment: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 2, lineHeight: 18 },
  replyBox: { marginTop: Spacing.sm, backgroundColor: Colors.surfaceLight, borderLeftWidth: 3, borderLeftColor: Colors.primary, borderRadius: Radius.sm, padding: Spacing.sm },
  replyLabel: { fontSize: FontSize.xs, fontWeight: '700', color: Colors.primary, marginBottom: 2 },
  replyText: { fontSize: FontSize.sm, color: Colors.textSecondary, lineHeight: 18 },
  replyForm: { marginTop: Spacing.sm, gap: Spacing.xs },
  replyInput: { backgroundColor: Colors.inputBg, borderRadius: Radius.sm, padding: Spacing.sm, color: Colors.text, fontSize: FontSize.xs, borderWidth: 1, borderColor: Colors.border, minHeight: 40 },
  replyBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: Spacing.xs },
  replyBtnText: { fontSize: FontSize.xs, color: Colors.primary, fontWeight: '600' },
});

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 55, paddingBottom: Spacing.lg, alignItems: 'center' },
  backBtn: { position: 'absolute', top: 50, left: 16 },
  name: { fontSize: FontSize.xl, fontWeight: '800', color: '#fff', marginTop: Spacing.md },
  bio: { fontSize: FontSize.sm, color: 'rgba(255,255,255,0.7)', marginTop: 4, textAlign: 'center', paddingHorizontal: Spacing.xl },
  statsRow: { flexDirection: 'row', gap: Spacing.xl, marginTop: Spacing.md },
  stat: { alignItems: 'center' },
  statNum: { fontSize: FontSize.xl, fontWeight: '800', color: '#fff' },
  statLabel: { fontSize: FontSize.xs, color: 'rgba(255,255,255,0.6)' },
  chatBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: Spacing.md, borderRadius: Radius.lg },
  chatBtnText: { color: '#fff', fontWeight: '700', fontSize: FontSize.md },
  tabBar: { flexDirection: 'row', marginTop: Spacing.lg, marginHorizontal: Spacing.lg, backgroundColor: Colors.surfaceLight, borderRadius: Radius.lg, padding: 3 },
  tab: { flex: 1, paddingVertical: Spacing.sm, alignItems: 'center', borderRadius: Radius.md },
  tabActive: { backgroundColor: Colors.primary },
  tabText: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.textSecondary },
  tabTextActive: { color: '#fff' },
  section: { marginTop: Spacing.md, paddingHorizontal: Spacing.lg },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.text, marginBottom: Spacing.md },
  empty: { color: Colors.textMuted, textAlign: 'center', paddingVertical: Spacing.xl },
  studentRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, backgroundColor: Colors.surface, padding: Spacing.md, borderRadius: Radius.md, marginBottom: Spacing.sm },
  studentCourse: { flex: 1, fontSize: FontSize.sm, fontWeight: '600', color: Colors.text },
  studentCount: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: '700' },
});

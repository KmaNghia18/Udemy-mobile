import React, { useState, useRef } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Dimensions, Alert, TextInput } from 'react-native';
import { Text, Chip, Divider, Avatar } from 'react-native-paper';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, router } from 'expo-router';
import { getAssetUrl } from '../../src/constants/api';
import { useGetCourseByIdQuery } from '../../src/features/courses/courseApi';
import { useAddToCartMutation } from '../../src/features/cart/cartApi';
import { useToggleWishlistMutation, useCheckWishlistQuery } from '../../src/features/wishlist/wishlistApi';
import { useCheckPurchasedQuery } from '../../src/features/orders/orderApi';
import { useGetCourseReviewsQuery, useCreateCourseReviewMutation } from '../../src/features/reviews/reviewApi';
import { useReplyCourseReviewMutation } from '../../src/features/reviews/reviewReplyApi';
import { useAppSelector } from '../../src/store/store';
import { useGetCourseCertificateQuery } from '../../src/features/certificates/certificateApi';
import { Colors, Spacing, Radius, FontSize } from '../../src/constants/theme';
import { formatPrice } from '../../src/utils/format';
import { timeAgo } from '../../src/utils/format';
import Toast from 'react-native-toast-message';
import { Video, ResizeMode } from 'expo-av';

const { width } = Dimensions.get('window');
const TABS = ['Giới thiệu', 'Bài học', 'Đánh giá'] as const;

export default function CourseDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const isAuth = useAppSelector(s => s.auth.isAuthenticated);
  const { data, isLoading } = useGetCourseByIdQuery(id!);
  const course = data?.data;
  const { data: reviewData } = useGetCourseReviewsQuery(id!);
  const reviews = reviewData?.data?.reviews || [];

  const [activeTab, setActiveTab] = useState(0);
  const [previewLessonId, setPreviewLessonId] = useState<string | null>(null);

  const [addToCart, { isLoading: adding }] = useAddToCartMutation();
  const [toggleWishlist] = useToggleWishlistMutation();
  const { data: wishData } = useCheckWishlistQuery({ targetType: 'course', targetId: id! }, { skip: !isAuth });
  const { data: purchasedData } = useCheckPurchasedQuery(id!, { skip: !isAuth });

  const isLiked = wishData?.data?.liked || false;
  const isPurchased = purchasedData?.data?.purchased || false;
  const { data: certData } = useGetCourseCertificateQuery(id!, { skip: !isAuth || !isPurchased });
  const certificate = certData?.data;

  const handleAddToCart = async () => {
    if (!isAuth) { router.push('/(auth)/login'); return; }
    try {
      await addToCart(id!).unwrap();
      Toast.show({ type: 'success', text1: 'Đã thêm vào giỏ hàng' });
    } catch (err: any) {
      Toast.show({ type: 'error', text1: err?.data?.message || 'Không thể thêm' });
    }
  };

  const handleWishlist = () => {
    if (!isAuth) { router.push('/(auth)/login'); return; }
    toggleWishlist({ targetType: 'course', targetId: id! });
  };

  if (isLoading || !course) {
    return <View style={styles.center}><Text style={{ color: Colors.textMuted }}>Đang tải...</Text></View>;
  }

  const lessons = course.lessons || [];

  return (
    <View style={{ flex: 1, backgroundColor: Colors.background }}>
      <ScrollView>
        {/* Thumbnail */}
        <View>
          <Image source={getAssetUrl(course.thumbnailUrl, course.updatedAt) || 'https://via.placeholder.com/400x225'} style={styles.thumbnail} contentFit="cover" />
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          {/* Title + Bookmark */}
          <View style={styles.titleRow}>
            <Text style={[styles.title, { flex: 1 }]}>{course.name}</Text>
            <TouchableOpacity onPress={handleWishlist} style={styles.bookmarkBtn}>
              <Ionicons name={isLiked ? 'bookmark' : 'bookmark-outline'} size={26} color={isLiked ? Colors.primary : Colors.textMuted} />
            </TouchableOpacity>
          </View>

          {/* Instructor */}
          <TouchableOpacity style={styles.instructorRow} onPress={() => router.push(`/instructor/${course.instructorId}`)}>
            <Image source={getAssetUrl(course.instructor?.user?.avatarUrl) || require('../../assets/images/icon.png')} style={styles.instructorAvatar} cachePolicy="none" />
            <Text style={styles.instructorName}>{course.instructor?.user?.name || 'Giảng viên'}</Text>
            <Ionicons name="chevron-forward" size={14} color={Colors.textMuted} />
          </TouchableOpacity>

          {/* Stats */}
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Ionicons name="star" size={16} color={Colors.star} />
              <Text style={styles.statText}>{Number(course.averageRating || 0).toFixed(1)} ({course.totalReviews})</Text>
            </View>
            <View style={styles.stat}>
              <Ionicons name="people-outline" size={16} color={Colors.textSecondary} />
              <Text style={styles.statText}>{course.purchased || 0} học viên</Text>
            </View>
          </View>

          {/* Tags + Certificate */}
          <View style={styles.tagsRow}>
            {course.level && (
              <View style={styles.tagChip}>
                <Ionicons name="school-outline" size={14} color="#2d3fbf" />
                <Text style={styles.tagChipText}>{course.level}</Text>
              </View>
            )}
            {course.categories && course.categories.length > 0 && (
              <View style={styles.tagChip}>
                <Ionicons name="folder-outline" size={14} color="#2d3fbf" />
                <Text style={styles.tagChipText}>{course.categories[0].name}</Text>
              </View>
            )}
            {isPurchased && (
              <TouchableOpacity
                style={[styles.certChip, certificate ? styles.certChipEarned : styles.certChipPending]}
                onPress={() => certificate ? router.push(`/certificate-detail?id=${certificate.id}`) : router.push('/certificates')}
              >
                <Ionicons name={certificate ? 'ribbon' : 'ribbon-outline'} size={14} color="#2d3fbf" />
                <Text style={{ fontSize: FontSize.xs, fontWeight: '600', color: Colors.text }}>
                  Certificate
                </Text>
                <Ionicons name="chevron-forward" size={12} color={Colors.textMuted} />
              </TouchableOpacity>
            )}
          </View>

          {/* Tab bar */}
          <View style={styles.tabBar}>
            {TABS.map((tab, i) => (
              <TouchableOpacity key={tab} style={[styles.tab, activeTab === i && styles.tabActive]} onPress={() => setActiveTab(i)}>
                <Text style={[styles.tabText, activeTab === i && styles.tabTextActive]}>{tab}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Tab: Giới thiệu */}
          {activeTab === 0 && (
            <View>
              <Text style={styles.sectionTitle}>Mô tả khóa học</Text>
              <Text style={styles.description}>{course.description}</Text>

              {course.benefits && course.benefits.length > 0 && (
                <>
                  <Text style={styles.sectionTitle}>Bạn sẽ học được</Text>
                  {course.benefits.map(b => (
                    <View key={b.id} style={styles.benefitRow}>
                      <Ionicons name="checkmark-circle" size={18} color={Colors.success} />
                      <Text style={styles.benefitText}>{b.benefit}</Text>
                    </View>
                  ))}
                </>
              )}

              {course.prerequisites && course.prerequisites.length > 0 && (
                <>
                  <Text style={styles.sectionTitle}>Yêu cầu</Text>
                  {course.prerequisites.map(p => (
                    <View key={p.id} style={styles.benefitRow}>
                      <Ionicons name="alert-circle-outline" size={18} color={Colors.warning} />
                      <Text style={styles.benefitText}>{p.prerequisite}</Text>
                    </View>
                  ))}
                </>
              )}
            </View>
          )}

          {/* Tab: Bài học */}
          {activeTab === 1 && (
            <View>
              <Text style={styles.sectionTitle}>Danh sách bài học ({lessons.length})</Text>
              {lessons.length > 0 ? [...lessons].sort((a, b) => a.orderIndex - b.orderIndex).map((lesson, i) => {
                const isFree = lesson.isFreePreview && lesson.videoUrl;
                const isPlaying = previewLessonId === lesson.id;
                return (
                  <View key={lesson.id}>
                    <TouchableOpacity
                      style={[styles.lessonRow, isFree && styles.lessonRowFree]}
                      activeOpacity={isFree ? 0.7 : 1}
                      onPress={() => {
                        if (isFree) setPreviewLessonId(isPlaying ? null : lesson.id);
                      }}
                    >
                      <View style={[styles.lessonNum, isFree && { backgroundColor: '#e6f9f0' }]}>
                        {isFree ? (
                          <Ionicons name={isPlaying ? 'pause' : 'play'} size={14} color={Colors.success} />
                        ) : (
                          <Text style={styles.lessonNumText}>{i + 1}</Text>
                        )}
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.lessonTitle}>{lesson.title}</Text>
                        {lesson.videoSection && <Text style={styles.lessonSection}>{lesson.videoSection}</Text>}
                      </View>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                        {lesson.isFreePreview && (
                          <View style={styles.freeBadge}><Text style={styles.freeBadgeText}>Free</Text></View>
                        )}
                        {lesson.videoLength ? (
                          <Text style={styles.lessonDuration}>{Math.round(lesson.videoLength / 60)} phút</Text>
                        ) : null}
                        {!lesson.isFreePreview && (
                          <Ionicons name="lock-closed" size={14} color={Colors.textMuted} />
                        )}
                      </View>
                    </TouchableOpacity>
                    {isPlaying && lesson.videoUrl && (
                      <View style={styles.videoContainer}>
                        <Video
                          source={{ uri: getAssetUrl(lesson.videoUrl) || lesson.videoUrl }}
                          useNativeControls
                          resizeMode={ResizeMode.CONTAIN}
                          shouldPlay
                          style={styles.videoPlayer}
                        />
                      </View>
                    )}
                  </View>
                );
              }) : (
                <Text style={{ color: Colors.textMuted, textAlign: 'center', paddingVertical: Spacing.lg }}>Chưa có bài học nào</Text>
              )}
            </View>
          )}

          {/* Tab: Đánh giá */}
          {activeTab === 2 && (
            <ReviewsSection courseId={id!} isPurchased={isPurchased} isAuth={isAuth} />
          )}

          <View style={{ height: 100 }} />
        </View>
      </ScrollView>

      {/* Bottom bar */}
      <View style={styles.bottomBar}>
        <View>
          <Text style={styles.price}>{Number(course.price) > 0 ? formatPrice(Number(course.price)) : 'Miễn phí'}</Text>
        </View>
        {isPurchased ? (
          <TouchableOpacity activeOpacity={0.8} onPress={() => router.push(`/course/learn/${id}`)}>
            <LinearGradient colors={[Colors.success, '#389e0d']} style={styles.buyBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
              <Ionicons name="play-circle" size={18} color="#fff" />
              <Text style={styles.buyText}>Vào học</Text>
            </LinearGradient>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity activeOpacity={0.8} onPress={handleAddToCart} disabled={adding}>
            <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={styles.buyBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
              <Ionicons name="cart-outline" size={18} color="#fff" />
              <Text style={styles.buyText}>{adding ? 'Đang thêm...' : 'Thêm vào giỏ'}</Text>
            </LinearGradient>
          </TouchableOpacity>
        )}
      </View>
    </View>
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

// ─── Reviews Section ────────────────────────────────────────────────────────
function ReviewsSection({ courseId, isPurchased, isAuth }: { courseId: string; isPurchased: boolean; isAuth: boolean }) {
  const { data } = useGetCourseReviewsQuery(courseId);
  const [createReview, { isLoading: posting }] = useCreateCourseReviewMutation();
  const [replyReview, { isLoading: replying }] = useReplyCourseReviewMutation();
  const reviews = data?.data?.reviews || [];

  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  const handleSubmit = async () => {
    if (!comment.trim()) { Toast.show({ type: 'error', text1: 'Vui lòng nhập nhận xét' }); return; }
    try {
      await createReview({ courseId, rating, comment: comment.trim() }).unwrap();
      Toast.show({ type: 'success', text1: 'Đã gửi đánh giá!' });
      setShowForm(false); setComment(''); setRating(5);
    } catch (err: any) {
      Toast.show({ type: 'error', text1: err?.data?.message || 'Lỗi gửi đánh giá' });
    }
  };

  const handleReply = async (reviewId: string) => {
    if (!replyText.trim()) return;
    try {
      await replyReview({ reviewId, comment: replyText.trim() }).unwrap();
      Toast.show({ type: 'success', text1: 'Đã gửi phản hồi!' });
      setReplyingTo(null); setReplyText('');
    } catch (err: any) {
      Toast.show({ type: 'error', text1: err?.data?.message || 'Lỗi gửi phản hồi' });
    }
  };

  return (
    <View>
      <Text style={styles.sectionTitle}>⭐ Đánh giá ({reviews.length})</Text>

      {/* Write review button */}
      {isAuth && isPurchased && !showForm && (
        <TouchableOpacity onPress={() => setShowForm(true)} style={rvs.writeBtn}>
          <Ionicons name="create-outline" size={16} color={Colors.primary} />
          <Text style={rvs.writeBtnText}>Viết đánh giá</Text>
        </TouchableOpacity>
      )}

      {/* Review form */}
      {showForm && (
        <View style={rvs.form}>
          <Text style={rvs.formLabel}>Đánh giá của bạn</Text>
          <StarRating rating={rating} onChange={setRating} size={28} />
          <TextInput style={rvs.formInput} placeholder="Nhận xét về khóa học..."
            placeholderTextColor={Colors.textMuted} value={comment} onChangeText={setComment}
            multiline numberOfLines={3} />
          <View style={rvs.formBtns}>
            <TouchableOpacity onPress={() => setShowForm(false)} style={rvs.cancelBtn}>
              <Text style={rvs.cancelText}>Hủy</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleSubmit} disabled={posting} activeOpacity={0.8}>
              <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={rvs.sendBtn}>
                <Text style={rvs.sendText}>{posting ? 'Đang gửi...' : 'Gửi đánh giá'}</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Review list */}
      {reviews.map(r => (
        <View key={r.id} style={rvs.item}>
          <Avatar.Image size={36} source={getAssetUrl(r.reviewer?.avatarUrl) ? { uri: getAssetUrl(r.reviewer?.avatarUrl)! } : require('../../assets/images/icon.png')} />
          <View style={{ flex: 1 }}>
            <View style={rvs.itemHeader}>
              <Text style={rvs.userName}>{r.reviewer?.name || 'Người dùng'}</Text>
              <Text style={rvs.time}>{timeAgo(r.createdAt)}</Text>
            </View>
            <StarRating rating={r.rating} size={14} />
            <Text style={rvs.comment}>{r.comment}</Text>

            {/* Existing reply */}
            {r.reply && (
              <View style={rvs.replyBox}>
                <Text style={rvs.replyLabel}>↩ Phản hồi từ giảng viên</Text>
                <Text style={rvs.replyText}>{r.reply.comment}</Text>
              </View>
            )}

            {/* Reply button (only if no reply yet and user is auth) */}
            {!r.reply && isAuth && (
              replyingTo === r.id ? (
                <View style={rvs.replyForm}>
                  <TextInput style={rvs.replyInput} placeholder="Nhập phản hồi..."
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
                <TouchableOpacity onPress={() => setReplyingTo(r.id)} style={rvs.replyBtn}>
                  <Ionicons name="chatbubble-outline" size={12} color={Colors.primary} />
                  <Text style={rvs.replyBtnText}>Phản hồi</Text>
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

const rvs = StyleSheet.create({
  writeBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: Colors.surfaceLight, paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md, borderRadius: Radius.md, alignSelf: 'flex-start', marginBottom: Spacing.md },
  writeBtnText: { color: Colors.primary, fontWeight: '600', fontSize: FontSize.sm },
  form: { backgroundColor: Colors.surface, borderRadius: Radius.md, padding: Spacing.base, marginBottom: Spacing.lg, gap: Spacing.sm },
  formLabel: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.text },
  formInput: { backgroundColor: Colors.inputBg, borderRadius: Radius.md, padding: Spacing.md, color: Colors.text, fontSize: FontSize.md, borderWidth: 1, borderColor: Colors.border, textAlignVertical: 'top', minHeight: 80 },
  formBtns: { flexDirection: 'row', justifyContent: 'flex-end', gap: Spacing.md },
  cancelBtn: { paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md },
  cancelText: { color: Colors.textMuted, fontWeight: '600' },
  sendBtn: { paddingVertical: Spacing.sm, paddingHorizontal: Spacing.lg, borderRadius: Radius.md },
  sendText: { color: '#fff', fontWeight: '700', fontSize: FontSize.sm },
  item: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.base, paddingBottom: Spacing.sm, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  itemHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  userName: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.text },
  time: { fontSize: FontSize.xs, color: Colors.textMuted },
  comment: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 4, lineHeight: 18 },
  replyBox: { marginTop: Spacing.sm, backgroundColor: Colors.surfaceLight, borderLeftWidth: 3, borderLeftColor: Colors.primary, borderRadius: Radius.sm, padding: Spacing.sm },
  replyLabel: { fontSize: FontSize.xs, fontWeight: '700', color: Colors.primary, marginBottom: 2 },
  replyText: { fontSize: FontSize.sm, color: Colors.textSecondary, lineHeight: 18 },
  replyForm: { marginTop: Spacing.sm, gap: Spacing.xs },
  replyInput: { backgroundColor: Colors.inputBg, borderRadius: Radius.sm, padding: Spacing.sm, color: Colors.text, fontSize: FontSize.xs, borderWidth: 1, borderColor: Colors.border, minHeight: 40 },
  replyBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: Spacing.xs },
  replyBtnText: { fontSize: FontSize.xs, color: Colors.primary, fontWeight: '600' },
});

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background },
  thumbnail: { width, height: width * 0.56 },
  backBtn: { position: 'absolute', top: 50, left: 16, backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 20, padding: 8 },
  content: { padding: Spacing.lg },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm },
  title: { fontSize: FontSize.xxl, fontWeight: '800', color: Colors.text, lineHeight: 32 },
  bookmarkBtn: { paddingTop: 4 },
  instructorRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: Spacing.md },
  instructorAvatar: { width: 24, height: 24, borderRadius: 12, backgroundColor: Colors.border },
  instructorName: { color: Colors.primary, fontSize: FontSize.md, fontWeight: '600', flex: 1 },
  statsRow: { flexDirection: 'row', gap: Spacing.lg, marginTop: Spacing.base },
  stat: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statText: { color: Colors.textSecondary, fontSize: FontSize.sm },
  tagsRow: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.md },
  tagChip: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 8, borderRadius: 20, backgroundColor: '#eef0fb' },
  tagChipText: { fontSize: FontSize.xs, fontWeight: '600', color: Colors.text },
  // Certificate
  certChip: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  certChipEarned: { backgroundColor: '#eef0fb', borderColor: '#c5cdf6' },
  certChipPending: { backgroundColor: '#f0f0f5', borderColor: '#e0e0e8' },
  // Tabs
  tabBar: { flexDirection: 'row', marginTop: Spacing.lg, backgroundColor: Colors.surfaceLight, borderRadius: Radius.lg, padding: 3 },
  tab: { flex: 1, paddingVertical: Spacing.sm, alignItems: 'center', borderRadius: Radius.md },
  tabActive: { backgroundColor: Colors.primary },
  tabText: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.textSecondary },
  tabTextActive: { color: '#fff' },
  divider: { backgroundColor: Colors.border, marginVertical: Spacing.lg },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.text, marginBottom: Spacing.md, marginTop: Spacing.md },
  description: { fontSize: FontSize.md, color: Colors.textSecondary, lineHeight: 22 },
  benefitRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm, marginBottom: Spacing.sm },
  benefitText: { fontSize: FontSize.md, color: Colors.text, flex: 1, lineHeight: 20 },
  // Lessons
  lessonRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, backgroundColor: Colors.surface, padding: Spacing.md, borderRadius: Radius.md, marginBottom: Spacing.sm },
  lessonNum: { width: 28, height: 28, borderRadius: 14, backgroundColor: Colors.surfaceLight, alignItems: 'center', justifyContent: 'center' },
  lessonNumText: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.primary },
  lessonTitle: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.text },
  lessonSection: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 2 },
  lessonDuration: { fontSize: FontSize.xs, color: Colors.textMuted },
  freeBadge: { backgroundColor: '#e6f9f0', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  freeBadgeText: { fontSize: FontSize.xs - 1, fontWeight: '700', color: Colors.success },
  lessonRowFree: { borderWidth: 1, borderColor: '#c5eeda' },
  videoContainer: { marginBottom: Spacing.sm, borderRadius: Radius.md, overflow: 'hidden', backgroundColor: '#000' },
  videoPlayer: { width: '100%', height: (width - Spacing.lg * 2) * 0.56 },
  // Bottom
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, backgroundColor: Colors.surface, borderTopWidth: 0.5, borderTopColor: Colors.border },
  price: { fontSize: FontSize.xl, fontWeight: '800', color: Colors.primary },
  buyBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, borderRadius: Radius.lg },
  buyText: { color: '#fff', fontSize: FontSize.md, fontWeight: '700' },
});

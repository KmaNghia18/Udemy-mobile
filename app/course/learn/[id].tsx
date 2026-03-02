import React, { useState, useRef, useCallback } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, FlatList, Dimensions, TextInput, Alert, Linking, Modal, Animated } from 'react-native';
import { Text, Avatar } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, router } from 'expo-router';
import { Video, ResizeMode } from 'expo-av';
import { getAssetUrl } from '../../../src/constants/api';
import { useGetCourseByIdQuery } from '../../../src/features/courses/courseApi';
import { useGetLessonsByCourseQuery } from '../../../src/features/lessons/lessonApi';
import { useGetCourseProgressQuery, useMarkCompleteMutation, useUnmarkCompleteMutation } from '../../../src/features/progress/progressApi';
import { useGetDiscussionsQuery, useCreateDiscussionMutation } from '../../../src/features/discussions/discussionApi';
import { useGetNotesQuery, useCreateNoteMutation, useUpdateNoteMutation, useDeleteNoteMutation } from '../../../src/features/notes/noteApi';
import { useGetMaterialsQuery } from '../../../src/features/lessons/lessonApi';
import { useToggleWishlistMutation, useCheckWishlistQuery } from '../../../src/features/wishlist/wishlistApi';
import { useIssueCertificateMutation } from '../../../src/features/certificates/certificateApi';
import { useAppSelector } from '../../../src/store/store';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Spacing, Radius, FontSize } from '../../../src/constants/theme';
import { timeAgo } from '../../../src/utils/format';

const { width } = Dimensions.get('window');
type Tab = 'lessons' | 'discussions' | 'notes';

export default function LearnScreen() {
  const { id: courseId } = useLocalSearchParams<{ id: string }>();
  const { data: courseData } = useGetCourseByIdQuery(courseId!);
  const { data: lessonsData } = useGetLessonsByCourseQuery(courseId!);
  const { data: progressData } = useGetCourseProgressQuery(courseId!);
  const [markComplete] = useMarkCompleteMutation();
  const [unmarkComplete] = useUnmarkCompleteMutation();
  const [issueCertificate] = useIssueCertificateMutation();

  const course = courseData?.data;
  const lessons = lessonsData?.data || [];
  const progress = progressData?.data;
  const completedIds = new Set(progress?.completedLessonIds || []);

  const [activeLessonId, setActiveLessonId] = useState<string | null>(lessons[0]?.id || null);
  const activeLesson = lessons.find(l => l.id === activeLessonId) || lessons[0];
  const videoRef = useRef<Video>(null);
  const [activeTab, setActiveTab] = useState<Tab>('lessons');
  const [showCelebration, setShowCelebration] = useState(false);

  const toggleComplete = async (lessonId: string) => {
    if (completedIds.has(lessonId)) {
      unmarkComplete(lessonId);
    } else {
      await markComplete(lessonId).unwrap();
      // Check if this was the last lesson
      const newCompletedCount = completedIds.size + 1;
      if (newCompletedCount >= lessons.length && lessons.length > 0) {
        // All lessons done! Issue certificate
        try {
          await issueCertificate(courseId!).unwrap();
        } catch (e: any) {
          // Certificate may already exist (409), that's ok
        }
        setShowCelebration(true);
      }
    }
  };

  return (
    <View style={s.container}>
      {/* Video player */}
      <View style={s.videoContainer}>
        {activeLesson?.videoUrl ? (
          <Video ref={videoRef} source={{ uri: getAssetUrl(activeLesson.videoUrl)! }}
            style={s.video} useNativeControls resizeMode={ResizeMode.CONTAIN} shouldPlay />
        ) : (
          <View style={[s.video, s.noVideo]}>
            <Ionicons name="videocam-off-outline" size={40} color={Colors.textMuted} />
            <Text style={{ color: Colors.textMuted, marginTop: 8 }}>Không có video</Text>
          </View>
        )}
      </View>

      {/* Header bar */}
      <View style={s.headerBar}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <View style={{ flex: 1, marginHorizontal: Spacing.md }}>
          <Text style={s.courseName} numberOfLines={1}>{course?.name}</Text>
          <Text style={s.progress}>Tiến độ: {progress?.progressPercent || 0}% ({progress?.completedLessons || 0}/{progress?.totalLessons || 0})</Text>
        </View>
        <TouchableOpacity onPress={() => router.push(`/quiz/${activeLessonId}`)}>
          <Ionicons name="document-text-outline" size={22} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Tab bar */}
      <View style={s.tabBar}>
        {(['lessons', 'discussions', 'notes'] as Tab[]).map(tab => (
          <TouchableOpacity key={tab} style={[s.tab, activeTab === tab && s.tabActive]} onPress={() => setActiveTab(tab)}>
            <Text style={[s.tabText, activeTab === tab && s.tabTextActive]}>
              {tab === 'lessons' ? '📖 Bài học' : tab === 'discussions' ? '💬 Thảo luận' : '📝 Ghi chú'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Tab content */}
      {activeTab === 'lessons' && (
        <ScrollView style={s.content}>
          {activeLesson && (
            <View style={s.lessonInfo}>
              <Text style={s.lessonTitle}>{activeLesson.title}</Text>
              {activeLesson.description ? <Text style={s.lessonDesc}>{activeLesson.description}</Text> : null}
            </View>
          )}

          {/* Materials */}
          {activeLesson && <MaterialsSection lessonId={activeLesson.id} />}

          <View style={s.progressBar}><View style={[s.progressFill, { width: `${progress?.progressPercent || 0}%` }]} /></View>
          <Text style={s.sectionTitle}>Danh sách bài học</Text>
          {lessons.map((lesson, idx) => {
            const isActive = lesson.id === activeLessonId;
            const isCompleted = completedIds.has(lesson.id);
            return (
              <TouchableOpacity key={lesson.id} style={[s.lessonItem, isActive && s.lessonItemActive]}
                onPress={() => setActiveLessonId(lesson.id)} activeOpacity={0.7}>
                <TouchableOpacity onPress={() => toggleComplete(lesson.id)} style={s.checkbox}>
                  <Ionicons name={isCompleted ? 'checkmark-circle' : 'ellipse-outline'} size={22}
                    color={isCompleted ? Colors.success : Colors.textMuted} />
                </TouchableOpacity>
                <View style={{ flex: 1 }}>
                  <Text style={[s.lessonItemTitle, isActive && { color: Colors.primary }]} numberOfLines={1}>
                    {idx + 1}. {lesson.title}
                  </Text>
                  <Text style={s.lessonItemDuration}>
                    {Math.round((lesson.videoLength || 0) / 60)} phút
                    {lesson.isFreePreview && '  •  Miễn phí'}
                  </Text>
                </View>
                <LessonHeartBtn lessonId={lesson.id} />
                {isActive && <Ionicons name="play-circle" size={20} color={Colors.primary} />}
              </TouchableOpacity>
            );
          })}
          <View style={{ height: 40 }} />
        </ScrollView>
      )}

      {activeTab === 'discussions' && activeLesson && (
        <DiscussionTab lessonId={activeLesson.id} />
      )}

      {activeTab === 'notes' && activeLesson && (
        <NotesTab lessonId={activeLesson.id} />
      )}

      {/* Celebration Modal */}
      <Modal visible={showCelebration} transparent animationType="fade">
        <View style={s.modalOverlay}>
          <View style={s.celebrationCard}>
            <LinearGradient colors={['#ffd700', '#f5a623']} style={s.celebrationBadge}>
              <Ionicons name="trophy" size={48} color="#fff" />
            </LinearGradient>
            <Text style={s.celebrationEmoji}>🎉🎓🎉</Text>
            <Text style={s.celebrationTitle}>Chúc mừng!</Text>
            <Text style={s.celebrationSubtitle}>Bạn đã hoàn thành khóa học</Text>
            <Text style={s.celebrationCourse}>{course?.name}</Text>
            <Text style={s.celebrationDesc}>Chứng chỉ đã được cấp cho bạn!</Text>
            <TouchableOpacity style={s.celebrationBtn}
              onPress={() => { setShowCelebration(false); router.push({ pathname: '/certificate-detail', params: { courseId: courseId! } }); }}>
              <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={s.celebrationBtnInner}>
                <Ionicons name="ribbon" size={18} color="#fff" />
                <Text style={s.celebrationBtnText}>Xem chứng chỉ</Text>
              </LinearGradient>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setShowCelebration(false)} style={{ marginTop: Spacing.md }}>
              <Text style={{ color: Colors.textMuted, fontSize: FontSize.sm }}>Đóng</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// ─── Lesson Heart Button ────────────────────────────────────────────────────
function LessonHeartBtn({ lessonId }: { lessonId: string }) {
  const isAuth = useAppSelector(s => s.auth.isAuthenticated);
  const { data } = useCheckWishlistQuery(
    { targetType: 'lesson', targetId: lessonId },
    { skip: !isAuth }
  );
  const [toggle] = useToggleWishlistMutation();
  const isLiked = data?.data?.liked ?? false;

  if (!isAuth) return null;

  return (
    <TouchableOpacity onPress={() => toggle({ targetType: 'lesson', targetId: lessonId })}
      style={{ paddingHorizontal: 4 }} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
      <Ionicons name={isLiked ? 'bookmark' : 'bookmark-outline'} size={18}
        color={isLiked ? Colors.primary : Colors.textMuted} />
    </TouchableOpacity>
  );
}

// ─── Materials Section ──────────────────────────────────────────────────────
function MaterialsSection({ lessonId }: { lessonId: string }) {
  const { data } = useGetMaterialsQuery(lessonId);
  const materials = data?.data || [];

  if (materials.length === 0) return null;

  const getIcon = (type: string) => {
    if (type?.includes('pdf')) return 'document-text';
    if (type?.includes('word') || type?.includes('doc')) return 'document';
    if (type?.includes('image') || type?.includes('png') || type?.includes('jpg')) return 'image';
    if (type?.includes('video')) return 'videocam';
    if (type?.includes('zip') || type?.includes('rar')) return 'archive';
    return 'attach';
  };

  const formatSize = (bytes: number | null) => {
    if (!bytes) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  };

  const openFile = (fileUrl: string) => {
    const url = getAssetUrl(fileUrl);
    if (url) Linking.openURL(url).catch(() => {});
  };

  return (
    <View style={ms.container}>
      <Text style={s.sectionTitle}>📎 Tài liệu ({materials.length})</Text>
      {materials.map(m => (
        <TouchableOpacity key={m.id} style={ms.card} onPress={() => openFile(m.fileUrl)} activeOpacity={0.7}>
          <Ionicons name={getIcon(m.fileType) as any} size={24} color={Colors.primary} />
          <View style={{ flex: 1 }}>
            <Text style={ms.title} numberOfLines={1}>{m.title}</Text>
            <Text style={ms.meta}>{m.fileType} {m.fileSize ? `• ${formatSize(m.fileSize)}` : ''}</Text>
          </View>
          <Ionicons name="download-outline" size={20} color={Colors.textMuted} />
        </TouchableOpacity>
      ))}
    </View>
  );
}

const ms = StyleSheet.create({
  container: { marginBottom: Spacing.lg },
  card: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, backgroundColor: Colors.surface, borderRadius: Radius.md, padding: Spacing.md, marginBottom: Spacing.xs },
  title: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.text },
  meta: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 1 },
});

// ─── Discussion Tab ─────────────────────────────────────────────────────────
function DiscussionTab({ lessonId }: { lessonId: string }) {
  const { data } = useGetDiscussionsQuery(lessonId);
  const [create, { isLoading }] = useCreateDiscussionMutation();
  const discussions = data?.data?.discussions || [];
  const [input, setInput] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);

  const handleSend = async (parentId?: string) => {
    if (!input.trim()) return;
    try {
      await create({ lessonId, content: input.trim(), parentId }).unwrap();
      setInput(''); setReplyingTo(null);
    } catch (err: any) {}
  };

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={discussions}
        keyExtractor={d => d.id}
        contentContainerStyle={{ padding: Spacing.lg, paddingBottom: 80 }}
        renderItem={({ item }) => (
          <DiscussionItem item={item} depth={0} lessonId={lessonId}
            replyingTo={replyingTo} setReplyingTo={setReplyingTo}
            input={input} setInput={setInput} handleSend={handleSend} isLoading={isLoading} />
        )}
        ListEmptyComponent={
          <View style={{ alignItems: 'center', paddingTop: 40 }}>
            <Ionicons name="chatbubbles-outline" size={48} color={Colors.textMuted} />
            <Text style={{ color: Colors.textMuted, marginTop: 8 }}>Chưa có thảo luận nào</Text>
          </View>
        }
      />
      {/* New discussion input (root comment) */}
      {!replyingTo && (
        <View style={ds.inputBar}>
          <TextInput style={ds.input} value={input} onChangeText={setInput}
            placeholder="Đặt câu hỏi..." placeholderTextColor={Colors.textMuted} multiline />
          <TouchableOpacity onPress={() => handleSend()} disabled={isLoading || !input.trim()}>
            <Ionicons name="send" size={22} color={input.trim() ? Colors.primary : Colors.textMuted} />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

// ─── Recursive Discussion Item ──────────────────────────────────────────────
import type { Discussion } from '../../../src/features/discussions/discussionApi';

function DiscussionItem({ item, depth, lessonId, replyingTo, setReplyingTo, input, setInput, handleSend, isLoading }: {
  item: Discussion; depth: number; lessonId: string;
  replyingTo: string | null; setReplyingTo: (id: string | null) => void;
  input: string; setInput: (t: string) => void; handleSend: (parentId?: string) => void; isLoading: boolean;
}) {
  const avatarSize = depth === 0 ? 32 : 24;
  const fontSize = depth === 0 ? FontSize.sm : FontSize.xs;

  return (
    <View style={[ds.item, depth > 0 && { marginLeft: Spacing.md, borderLeftWidth: 2, borderLeftColor: Colors.border, paddingLeft: Spacing.sm, marginBottom: Spacing.xs }]}>
      <Avatar.Image size={avatarSize} source={getAssetUrl(item.author?.avatarUrl) ? { uri: getAssetUrl(item.author?.avatarUrl)! } : require('../../../assets/images/icon.png')} />
      <View style={{ flex: 1 }}>
        <View style={ds.header}>
          <Text style={[ds.name, { fontSize }]}>{item.author?.name || 'Người dùng'}</Text>
          <Text style={ds.time}>{timeAgo(item.createdAt)}</Text>
        </View>
        <Text style={[ds.text, { fontSize }]}>{item.content}</Text>

        {/* Reply button */}
        <TouchableOpacity onPress={() => setReplyingTo(replyingTo === item.id ? null : item.id)} style={ds.replyBtn}>
          <Ionicons name="chatbubble-outline" size={12} color={Colors.primary} />
          <Text style={ds.replyBtnText}>Trả lời {item.replies && item.replies.length > 0 ? `(${item.replies.length})` : ''}</Text>
        </TouchableOpacity>

        {/* Reply input */}
        {replyingTo === item.id && (
          <View style={ds.replyInputRow}>
            <TextInput style={ds.replyInput} value={input} onChangeText={setInput}
              placeholder="Trả lời..." placeholderTextColor={Colors.textMuted} />
            <TouchableOpacity onPress={() => handleSend(item.id)} disabled={isLoading || !input.trim()}>
              <Ionicons name="send" size={18} color={input.trim() ? Colors.primary : Colors.textMuted} />
            </TouchableOpacity>
          </View>
        )}

        {/* Recursive replies */}
        {item.replies && item.replies.length > 0 && item.replies.map(r => (
          <DiscussionItem key={r.id} item={r} depth={depth + 1} lessonId={lessonId}
            replyingTo={replyingTo} setReplyingTo={setReplyingTo}
            input={input} setInput={setInput} handleSend={handleSend} isLoading={isLoading} />
        ))}
      </View>
    </View>
  );
}

const ds = StyleSheet.create({
  item: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.base, paddingBottom: Spacing.sm, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: FontSize.sm, fontWeight: '700', color: Colors.text },
  time: { fontSize: FontSize.xs, color: Colors.textMuted },
  text: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 2, lineHeight: 18 },
  replyBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: Spacing.xs },
  replyBtnText: { fontSize: FontSize.xs, color: Colors.primary, fontWeight: '600' },
  replies: { marginTop: Spacing.sm, marginLeft: Spacing.sm, borderLeftWidth: 2, borderLeftColor: Colors.border, paddingLeft: Spacing.sm },
  replyItem: { flexDirection: 'row', gap: Spacing.xs, marginBottom: Spacing.xs },
  replyName: { fontSize: FontSize.xs, fontWeight: '700', color: Colors.text },
  replyText: { fontSize: FontSize.xs, color: Colors.textSecondary, lineHeight: 16 },
  replyInputRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginTop: Spacing.sm },
  replyInput: { flex: 1, backgroundColor: Colors.inputBg, borderRadius: Radius.md, paddingHorizontal: Spacing.sm, paddingVertical: 6, color: Colors.text, fontSize: FontSize.xs, borderWidth: 1, borderColor: Colors.border },
  inputBar: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, borderTopWidth: 0.5, borderTopColor: Colors.border, backgroundColor: Colors.background },
  input: { flex: 1, backgroundColor: Colors.inputBg, borderRadius: Radius.lg, paddingHorizontal: Spacing.md, paddingVertical: 8, color: Colors.text, fontSize: FontSize.md, maxHeight: 80, borderWidth: 1, borderColor: Colors.border },
});

// ─── Notes Tab ──────────────────────────────────────────────────────────────
function NotesTab({ lessonId }: { lessonId: string }) {
  const { data } = useGetNotesQuery(lessonId);
  const [create, { isLoading: creating }] = useCreateNoteMutation();
  const [updateNote] = useUpdateNoteMutation();
  const [deleteNote] = useDeleteNoteMutation();
  const notes = data?.data || [];
  const [input, setInput] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editText, setEditText] = useState('');

  const handleAdd = async () => {
    if (!input.trim()) return;
    try {
      await create({ lessonId, content: input.trim() }).unwrap();
      setInput('');
    } catch (err: any) {}
  };

  const handleEdit = async () => {
    if (!editText.trim() || editingId === null) return;
    try {
      await updateNote({ id: editingId, content: editText.trim() }).unwrap();
      setEditingId(null); setEditText('');
    } catch (err: any) {}
  };

  const handleDelete = (id: number) => {
    Alert.alert('Xóa ghi chú?', '', [
      { text: 'Hủy' },
      { text: 'Xóa', style: 'destructive', onPress: () => deleteNote(id) },
    ]);
  };

  const startEdit = (note: { id: number; content: string }) => {
    setEditingId(note.id);
    setEditText(note.content);
  };

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={notes}
        keyExtractor={n => String(n.id)}
        contentContainerStyle={{ padding: Spacing.lg, paddingBottom: 80 }}
        renderItem={({ item }) => (
          <View style={ns.card}>
            {editingId === item.id ? (
              <>
                <TextInput style={ns.editInput} value={editText} onChangeText={setEditText}
                  multiline autoFocus />
                <View style={ns.editBtns}>
                  <TouchableOpacity onPress={() => { setEditingId(null); setEditText(''); }}>
                    <Text style={{ color: Colors.textMuted, fontSize: FontSize.xs }}>Hủy</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={handleEdit}>
                    <Text style={{ color: Colors.primary, fontWeight: '700', fontSize: FontSize.xs }}>Lưu</Text>
                  </TouchableOpacity>
                </View>
              </>
            ) : (
              <>
                <Text style={ns.content}>{item.content}</Text>
                <View style={ns.footer}>
                  <Text style={ns.time}>{timeAgo(item.createdAt)}</Text>
                  <View style={{ flexDirection: 'row', gap: Spacing.md }}>
                    <TouchableOpacity onPress={() => startEdit(item)}>
                      <Ionicons name="create-outline" size={16} color={Colors.primary} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleDelete(item.id)}>
                      <Ionicons name="trash-outline" size={16} color={Colors.error} />
                    </TouchableOpacity>
                  </View>
                </View>
              </>
            )}
          </View>
        )}
        ListEmptyComponent={
          <View style={{ alignItems: 'center', paddingTop: 40 }}>
            <Ionicons name="document-text-outline" size={48} color={Colors.textMuted} />
            <Text style={{ color: Colors.textMuted, marginTop: 8 }}>Chưa có ghi chú nào</Text>
          </View>
        }
      />
      <View style={ns.inputBar}>
        <TextInput style={ns.input} value={input} onChangeText={setInput}
          placeholder="Thêm ghi chú..." placeholderTextColor={Colors.textMuted} multiline />
        <TouchableOpacity onPress={handleAdd} disabled={creating || !input.trim()}>
          <Ionicons name="add-circle" size={28} color={input.trim() ? Colors.primary : Colors.textMuted} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const ns = StyleSheet.create({
  card: { backgroundColor: Colors.surface, borderRadius: Radius.md, padding: Spacing.md, marginBottom: Spacing.sm },
  content: { fontSize: FontSize.md, color: Colors.text, lineHeight: 20 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: Spacing.sm },
  time: { fontSize: FontSize.xs, color: Colors.textMuted },
  editInput: { backgroundColor: Colors.inputBg, borderRadius: Radius.sm, padding: Spacing.sm, color: Colors.text, fontSize: FontSize.md, borderWidth: 1, borderColor: Colors.border, minHeight: 60, textAlignVertical: 'top' },
  editBtns: { flexDirection: 'row', justifyContent: 'flex-end', gap: Spacing.md, marginTop: Spacing.sm },
  inputBar: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, borderTopWidth: 0.5, borderTopColor: Colors.border, backgroundColor: Colors.background },
  input: { flex: 1, backgroundColor: Colors.inputBg, borderRadius: Radius.lg, paddingHorizontal: Spacing.md, paddingVertical: 8, color: Colors.text, fontSize: FontSize.md, maxHeight: 80, borderWidth: 1, borderColor: Colors.border },
});

// ─── Styles ─────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  videoContainer: { width, height: width * 0.56, backgroundColor: '#000' },
  video: { width: '100%', height: '100%' },
  noVideo: { justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.surface },
  headerBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  courseName: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text },
  progress: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 1 },
  tabBar: { flexDirection: 'row', borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  tab: { flex: 1, paddingVertical: Spacing.md, alignItems: 'center' },
  tabActive: { borderBottomWidth: 2, borderBottomColor: Colors.primary },
  tabText: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.textMuted },
  tabTextActive: { color: Colors.primary },
  content: { flex: 1, paddingHorizontal: Spacing.lg },
  lessonInfo: { paddingVertical: Spacing.base },
  lessonTitle: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.text },
  lessonDesc: { fontSize: FontSize.md, color: Colors.textSecondary, marginTop: Spacing.sm, lineHeight: 20 },
  progressBar: { height: 4, backgroundColor: Colors.border, borderRadius: 2, marginBottom: Spacing.lg },
  progressFill: { height: 4, backgroundColor: Colors.primary, borderRadius: 2 },
  sectionTitle: { fontSize: FontSize.base, fontWeight: '700', color: Colors.text, marginBottom: Spacing.md },
  lessonItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.md, paddingHorizontal: Spacing.sm, borderRadius: Radius.sm, marginBottom: 2, gap: Spacing.sm },
  lessonItemActive: { backgroundColor: Colors.surfaceLight },
  checkbox: { padding: 2 },
  lessonItemTitle: { fontSize: FontSize.sm, color: Colors.text, fontWeight: '500' },
  lessonItemDuration: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
  // Celebration modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center', padding: Spacing.lg },
  celebrationCard: { backgroundColor: Colors.surface, borderRadius: Radius.xl, padding: Spacing.xl, alignItems: 'center', width: '100%', maxWidth: 340 },
  celebrationBadge: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.md },
  celebrationEmoji: { fontSize: 36, marginBottom: Spacing.sm },
  celebrationTitle: { fontSize: 28, fontWeight: '800', color: Colors.text, marginBottom: 4 },
  celebrationSubtitle: { fontSize: FontSize.md, color: Colors.textSecondary },
  celebrationCourse: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.primary, textAlign: 'center', marginVertical: Spacing.md },
  celebrationDesc: { fontSize: FontSize.sm, color: Colors.textSecondary, marginBottom: Spacing.lg },
  celebrationBtn: { width: '100%' },
  celebrationBtnInner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, paddingVertical: Spacing.md, borderRadius: Radius.lg },
  celebrationBtnText: { color: '#fff', fontSize: FontSize.md, fontWeight: '700' },
});

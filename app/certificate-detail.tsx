import React from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, Share } from 'react-native';
import { Text } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, router } from 'expo-router';
import { Image } from 'expo-image';
import { useGetCourseCertificateQuery } from '../src/features/certificates/certificateApi';
import { getAssetUrl } from '../src/constants/api';
import { Colors, Spacing, Radius, FontSize } from '../src/constants/theme';
import { formatDate } from '../src/utils/format';

export default function CertificateDetailScreen() {
  const { courseId } = useLocalSearchParams<{ courseId: string }>();
  const { data, isLoading } = useGetCourseCertificateQuery(courseId!);
  const cert = data?.data;

  if (isLoading) {
    return <View style={s.center}><Text style={{ color: Colors.textMuted }}>Đang tải...</Text></View>;
  }

  if (!cert) {
    return (
      <View style={s.container}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => router.back()}><Ionicons name="arrow-back" size={22} color={Colors.text} /></TouchableOpacity>
          <Text style={s.headerTitle}>Chứng chỉ</Text>
          <View style={{ width: 22 }} />
        </View>
        <View style={s.center}>
          <Ionicons name="ribbon-outline" size={64} color={Colors.textMuted} />
          <Text style={{ color: Colors.textMuted }}>Không tìm thấy chứng chỉ</Text>
        </View>
      </View>
    );
  }

  const handleShare = async () => {
    await Share.share({
      message: `🏅 CHỨNG CHỈ HOÀN THÀNH\n\nKhóa học: ${cert.courseNameAtIssue}\nHọc viên: ${cert.userNameAtIssue}\nGiảng viên: ${cert.mentorNameAtIssue}\nMã chứng chỉ: ${cert.certificateCode}\nNgày cấp: ${formatDate(cert.issueDate)}`,
    });
  };

  return (
    <View style={s.container}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()}><Ionicons name="arrow-back" size={22} color={Colors.text} /></TouchableOpacity>
        <Text style={s.headerTitle}>🏅 Chi tiết chứng chỉ</Text>
        <TouchableOpacity onPress={handleShare}><Ionicons name="share-outline" size={22} color={Colors.primary} /></TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ padding: Spacing.lg, alignItems: 'center' }}>
        {/* Certificate Card */}
        <LinearGradient colors={['#ffd700', '#f5a623', '#e8960c']} style={s.certCard}>
          <View style={s.certInner}>
            {/* Top badge */}
            <View style={s.badgeRow}>
              <Ionicons name="ribbon" size={40} color="#fff" />
            </View>
            <Text style={s.certLabel}>CHỨNG CHỈ HOÀN THÀNH</Text>
            <View style={s.divider} />

            {/* Course thumbnail */}
            {(cert as any).course?.thumbnailUrl && (
              <Image source={getAssetUrl((cert as any).course.thumbnailUrl)} style={s.courseThumbnail} contentFit="cover" />
            )}

            {/* Course name */}
            <Text style={s.certCourse}>{cert.courseNameAtIssue}</Text>

            {/* Student */}
            <Text style={s.certSubLabel}>Cấp cho</Text>
            <Text style={s.certStudent}>{cert.userNameAtIssue}</Text>

            {/* Mentor */}
            <Text style={s.certSubLabel}>Giảng viên</Text>
            <Text style={s.certMentor}>{cert.mentorNameAtIssue}</Text>

            <View style={s.divider} />

            {/* Code and Date */}
            <View style={s.infoRow}>
              <View style={s.infoItem}>
                <Text style={s.infoLabel}>Mã chứng chỉ</Text>
                <Text style={s.infoValue}>{cert.certificateCode}</Text>
              </View>
              <View style={s.infoItem}>
                <Text style={s.infoLabel}>Ngày cấp</Text>
                <Text style={s.infoValue}>{formatDate(cert.issueDate)}</Text>
              </View>
            </View>
          </View>
        </LinearGradient>

        {/* Share button */}
        <TouchableOpacity onPress={handleShare} style={s.shareBtn}>
          <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={s.shareBtnInner}>
            <Ionicons name="share-social" size={18} color="#fff" />
            <Text style={s.shareBtnText}>Chia sẻ chứng chỉ</Text>
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background, gap: Spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 55, paddingHorizontal: Spacing.lg, paddingBottom: Spacing.md },
  headerTitle: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.text },
  certCard: { width: '100%', borderRadius: Radius.lg, padding: 3, marginBottom: Spacing.lg },
  certInner: { backgroundColor: '#fffef5', borderRadius: Radius.lg - 2, padding: Spacing.lg, alignItems: 'center' },
  badgeRow: { backgroundColor: '#f5a623', borderRadius: 30, width: 60, height: 60, justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.md },
  certLabel: { fontSize: FontSize.sm, fontWeight: '800', color: '#8B6914', letterSpacing: 2, marginBottom: Spacing.md },
  divider: { width: '80%', height: 1, backgroundColor: '#e8c94a', marginVertical: Spacing.md },
  courseThumbnail: { width: 120, height: 80, borderRadius: Radius.md, marginBottom: Spacing.md },
  certCourse: { fontSize: FontSize.xl, fontWeight: '800', color: '#333', textAlign: 'center', marginBottom: Spacing.md },
  certSubLabel: { fontSize: FontSize.xs, color: '#8B6914', fontWeight: '600', marginTop: Spacing.sm },
  certStudent: { fontSize: FontSize.lg, fontWeight: '700', color: '#333' },
  certMentor: { fontSize: FontSize.md, fontWeight: '600', color: '#555' },
  infoRow: { flexDirection: 'row', gap: Spacing.xl, marginTop: Spacing.sm },
  infoItem: { alignItems: 'center' },
  infoLabel: { fontSize: FontSize.xs, color: '#8B6914', fontWeight: '600' },
  infoValue: { fontSize: FontSize.sm, fontWeight: '700', color: '#333', marginTop: 2 },
  shareBtn: { width: '100%' },
  shareBtnInner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, paddingVertical: Spacing.md, borderRadius: Radius.lg },
  shareBtnText: { color: '#fff', fontSize: FontSize.md, fontWeight: '700' },
});

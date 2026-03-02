import React from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, RefreshControl, Share } from 'react-native';
import { StaggerItem, ScalePress } from '../src/components/Animated';
import { Text } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useGetMyCertificatesQuery } from '../src/features/certificates/certificateApi';
import { Colors, Spacing, Radius, FontSize } from '../src/constants/theme';
import { formatDate } from '../src/utils/format';

export default function CertificatesScreen() {
  const { data, isLoading, refetch } = useGetMyCertificatesQuery();
  const certs = data?.data || [];

  const handleShare = async (cert: typeof certs[0]) => {
    await Share.share({ message: `🏅 Chứng chỉ: ${cert.courseNameAtIssue}\nMã: ${cert.certificateCode}\nNgày cấp: ${formatDate(cert.issueDate)}` });
  };

  return (
    <View style={s.container}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()}><Ionicons name="arrow-back" size={22} color={Colors.text} /></TouchableOpacity>
        <Text style={s.title}>🏅 Chứng chỉ</Text>
        <View style={{ width: 22 }} />
      </View>

      <FlatList
        data={certs}
        keyExtractor={c => c.id}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={Colors.primary} />}
        contentContainerStyle={{ paddingHorizontal: Spacing.lg, paddingBottom: 40 }}
        renderItem={({ item, index }) => (
          <StaggerItem index={index} delay={80}>
            <ScalePress>
              <TouchableOpacity style={s.card} activeOpacity={0.85}
                onPress={() => router.push({ pathname: '/certificate-detail', params: { courseId: item.courseId } })}>
                <LinearGradient colors={['#ffd700', '#f5a623']} style={s.cardBadge}>
                  <Ionicons name="ribbon" size={28} color="#fff" />
                </LinearGradient>
                <View style={s.cardBody}>
                  <Text style={s.cardTitle}>{item.courseNameAtIssue}</Text>
                  <Text style={s.cardSub}>Giảng viên: {item.mentorNameAtIssue}</Text>
                  <Text style={s.cardCode}>Mã: {item.certificateCode}</Text>
                  <Text style={s.cardDate}>Cấp ngày: {formatDate(item.issueDate)}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} style={{ paddingRight: Spacing.sm }} />
              </TouchableOpacity>
            </ScalePress>
          </StaggerItem>
        )}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="ribbon-outline" size={64} color={Colors.textMuted} />
            <Text style={s.emptyText}>Hoàn thành 100% khóa học để nhận chứng chỉ</Text>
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
  cardBadge: { width: 56, height: '100%', justifyContent: 'center', alignItems: 'center', minHeight: 80 },
  cardBody: { flex: 1, padding: Spacing.md },
  cardTitle: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text },
  cardSub: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 2 },
  cardCode: { fontSize: FontSize.xs, color: Colors.primary, fontWeight: '700', marginTop: 4 },
  cardDate: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
  shareBtn: { paddingHorizontal: Spacing.md },
  empty: { justifyContent: 'center', alignItems: 'center', paddingTop: 80, gap: Spacing.md },
  emptyText: { color: Colors.textMuted, fontSize: FontSize.md, textAlign: 'center' },
});

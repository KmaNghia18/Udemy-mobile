import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { Text } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors, Spacing, Radius, FontSize } from '../src/constants/theme';
import { useGetMyInstructorProfileQuery, useRegisterInstructorMutation } from '../src/features/instructor/instructorApi';
import { useAppSelector } from '../src/store/store';
import { BounceIn, FadeSection, ScalePress } from '../src/components/Animated';

export default function InstructorRegisterScreen() {
  const isAuth = useAppSelector(s => s.auth.isAuthenticated);
  const { data: profileData, isLoading: profileLoading } = useGetMyInstructorProfileQuery(undefined, { skip: !isAuth });
  const [registerInstructor, { isLoading: registering }] = useRegisterInstructorMutation();

  const [bio, setBio] = useState('');
  const [experience, setExperience] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const instructorProfile = profileData?.data;

  const handleSubmit = async () => {
    setError('');
    if (!bio.trim()) {
      setError('Vui lòng nhập giới thiệu bản thân');
      return;
    }
    if (!experience.trim() || isNaN(Number(experience)) || Number(experience) < 0) {
      setError('Vui lòng nhập số năm kinh nghiệm hợp lệ');
      return;
    }
    try {
      await registerInstructor({ bio: bio.trim(), experience: Number(experience) }).unwrap();
      setSuccess(true);
    } catch (err: any) {
      setError(err?.data?.message || 'Đăng ký thất bại, vui lòng thử lại');
    }
  };

  // Already registered — show status
  if (instructorProfile || success) {
    const approved = instructorProfile?.approved ?? false;
    return (
      <View style={styles.container}>
        <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Đăng ký giảng viên</Text>
          <View style={{ width: 40 }} />
        </LinearGradient>

        <View style={styles.statusContainer}>
          <BounceIn delay={200}>
            <View style={[styles.statusIcon, { backgroundColor: approved ? Colors.success + '20' : Colors.warning + '20' }]}>
              <Ionicons
                name={approved ? 'checkmark-circle' : 'time'}
                size={64}
                color={approved ? Colors.success : Colors.warning}
              />
            </View>
          </BounceIn>
          <Text style={styles.statusTitle}>
            {approved ? 'Bạn đã là giảng viên!' : 'Đang chờ phê duyệt'}
          </Text>
          <Text style={styles.statusDesc}>
            {approved
              ? 'Tài khoản giảng viên của bạn đã được admin phê duyệt. Bạn có thể đăng nhập vào app Instructor để quản lý khóa học.'
              : success
                ? 'Đăng ký thành công! Yêu cầu của bạn đã được gửi đến admin. Vui lòng chờ phê duyệt.'
                : 'Yêu cầu đăng ký giảng viên của bạn đang được admin xem xét. Vui lòng chờ phê duyệt.'
            }
          </Text>

          {instructorProfile && (
            <FadeSection delay={400}>
              <View style={styles.infoCard}>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Giới thiệu</Text>
                  <Text style={styles.infoValue}>{instructorProfile.bio || '—'}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Kinh nghiệm</Text>
                  <Text style={styles.infoValue}>{instructorProfile.experience} năm</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Trạng thái</Text>
                  <View style={[styles.badge, { backgroundColor: approved ? Colors.success + '20' : Colors.warning + '20' }]}>
                    <Text style={[styles.badgeText, { color: approved ? Colors.success : Colors.warning }]}>
                      {approved ? 'Đã duyệt' : 'Chờ duyệt'}
                    </Text>
                  </View>
                </View>
              </View>
            </FadeSection>
          )}

          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Quay lại</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Registration form
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.container}>
        <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Đăng ký giảng viên</Text>
          <View style={{ width: 40 }} />
        </LinearGradient>

        <ScrollView style={styles.formScroll} contentContainerStyle={styles.formContent}>
          {/* Intro section */}
          <BounceIn delay={100}>
            <View style={styles.introCard}>
              <Ionicons name="school" size={40} color={Colors.primary} />
              <Text style={styles.introTitle}>Trở thành giảng viên</Text>
              <Text style={styles.introDesc}>
                Chia sẻ kiến thức của bạn với cộng đồng. Đăng ký làm giảng viên để tạo và quản lý khóa học của riêng bạn.
              </Text>
            </View>
          </BounceIn>

          {/* Form */}
          <FadeSection delay={200}>
            <View style={styles.formGroup}>
              <Text style={styles.label}>Giới thiệu bản thân *</Text>
              <TextInput
                style={styles.textArea}
                placeholder="Mô tả về bản thân, chuyên môn, sở trường..."
                placeholderTextColor={Colors.textMuted}
                value={bio}
                onChangeText={setBio}
                multiline
                numberOfLines={5}
                textAlignVertical="top"
              />
            </View>
          </FadeSection>

          <FadeSection delay={300}>
            <View style={styles.formGroup}>
              <Text style={styles.label}>Số năm kinh nghiệm *</Text>
              <TextInput
                style={styles.input}
                placeholder="Ví dụ: 3"
                placeholderTextColor={Colors.textMuted}
                value={experience}
                onChangeText={setExperience}
                keyboardType="numeric"
              />
            </View>
          </FadeSection>

          {error ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={18} color={Colors.error} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <TouchableOpacity
            style={[styles.submitBtn, registering && { opacity: 0.6 }]}
            onPress={handleSubmit}
            disabled={registering}
            activeOpacity={0.8}
          >
            <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={styles.submitGrad}>
              <Ionicons name="send" size={20} color="#fff" />
              <Text style={styles.submitText}>
                {registering ? 'Đang gửi...' : 'Gửi đăng ký'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          <View style={{ height: 40 }} />
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: 50, paddingBottom: Spacing.base, paddingHorizontal: Spacing.base,
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { color: '#fff', fontSize: FontSize.lg, fontWeight: '700' },
  // Status view
  statusContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: Spacing.xl },
  statusIcon: { width: 100, height: 100, borderRadius: 50, justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.lg },
  statusTitle: { fontSize: FontSize.xl, fontWeight: '800', color: Colors.text, marginBottom: Spacing.sm, textAlign: 'center' },
  statusDesc: { fontSize: FontSize.md, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22 },
  infoCard: {
    width: '100%', backgroundColor: Colors.surface, borderRadius: Radius.md,
    padding: Spacing.base, marginTop: Spacing.xl,
  },
  infoRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: Spacing.sm, borderBottomWidth: 0.5, borderBottomColor: Colors.border,
  },
  infoLabel: { fontSize: FontSize.sm, color: Colors.textSecondary, fontWeight: '500' },
  infoValue: { fontSize: FontSize.sm, color: Colors.text, fontWeight: '600', flex: 1, textAlign: 'right', marginLeft: Spacing.md },
  badge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12 },
  badgeText: { fontSize: FontSize.xs, fontWeight: '700' },
  backButton: {
    marginTop: Spacing.xl, backgroundColor: Colors.surface,
    paddingVertical: Spacing.base, paddingHorizontal: Spacing.xl,
    borderRadius: Radius.lg,
  },
  backButtonText: { color: Colors.text, fontSize: FontSize.md, fontWeight: '600' },
  // Form
  formScroll: { flex: 1 },
  formContent: { padding: Spacing.lg },
  introCard: {
    backgroundColor: Colors.surface, borderRadius: Radius.md,
    padding: Spacing.lg, alignItems: 'center', marginBottom: Spacing.xl,
  },
  introTitle: { fontSize: FontSize.xl, fontWeight: '800', color: Colors.text, marginTop: Spacing.md },
  introDesc: { fontSize: FontSize.sm, color: Colors.textSecondary, textAlign: 'center', marginTop: Spacing.sm, lineHeight: 20 },
  formGroup: { marginBottom: Spacing.lg },
  label: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.text, marginBottom: Spacing.sm },
  input: {
    backgroundColor: Colors.surface, borderRadius: Radius.md,
    paddingHorizontal: Spacing.base, paddingVertical: Spacing.base,
    fontSize: FontSize.md, color: Colors.text,
    borderWidth: 1, borderColor: Colors.border,
  },
  textArea: {
    backgroundColor: Colors.surface, borderRadius: Radius.md,
    paddingHorizontal: Spacing.base, paddingVertical: Spacing.base,
    fontSize: FontSize.md, color: Colors.text,
    borderWidth: 1, borderColor: Colors.border,
    minHeight: 120,
  },
  errorBox: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    backgroundColor: Colors.error + '15', padding: Spacing.base,
    borderRadius: Radius.md, marginBottom: Spacing.lg,
  },
  errorText: { color: Colors.error, fontSize: FontSize.sm, flex: 1 },
  submitBtn: { borderRadius: Radius.lg, overflow: 'hidden' },
  submitGrad: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: Spacing.sm, paddingVertical: Spacing.base,
  },
  submitText: { color: '#fff', fontSize: FontSize.md, fontWeight: '700' },
});

import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Text, Avatar } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAppSelector, useAppDispatch } from '../../src/store/store';
import { getAssetUrl } from '../../src/constants/api';
import { logout } from '../../src/features/auth/authSlice';
import { baseApi } from '../../src/store/baseApi';
import { storage } from '../../src/utils/storage';
import { Colors, Spacing, Radius, FontSize } from '../../src/constants/theme';
import { useGetMyInstructorProfileQuery } from '../../src/features/instructor/instructorApi';
import { StaggerItem, ScalePress, FadeSection, BounceIn } from '../../src/components/Animated';

export default function ProfileTab() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(s => s.auth.user);
  const isAuth = useAppSelector(s => s.auth.isAuthenticated);
  const { data: instrData } = useGetMyInstructorProfileQuery(undefined, { skip: !isAuth });
  const instrProfile = instrData?.data;

  const handleLogout = async () => {
    await storage.clearTokens();
    dispatch(logout());
    dispatch(baseApi.util.resetApiState());
    router.replace('/(auth)/login');
  };

  if (!isAuth) {
    return (
      <View style={styles.center}>
        <Ionicons name="person-outline" size={48} color={Colors.textMuted} />
        <Text style={styles.emptyText}>Đăng nhập để xem tài khoản</Text>
        <TouchableOpacity onPress={() => router.push('/(auth)/login')} style={styles.loginBtn}>
          <Text style={styles.loginBtnText}>Đăng nhập</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Dynamic instructor menu label
  const instrLabel = !instrProfile
    ? 'Đăng ký giảng viên'
    : instrProfile.approved
      ? 'Giảng viên ✅'
      : 'Đang chờ duyệt giảng viên ⏳';

  const menuItems: { icon: string; label: string; onPress: () => void }[] = [
    { icon: 'person-outline', label: 'Chỉnh sửa hồ sơ', onPress: () => router.push('/edit-profile') },
    { icon: 'school-outline', label: instrLabel, onPress: () => router.push('/instructor-register') },
    { icon: 'receipt-outline', label: 'Lịch sử đơn hàng', onPress: () => router.push('/orders') },
    { icon: 'bookmark-outline', label: 'Khóa học yêu thích', onPress: () => router.push('/wishlist') },
    { icon: 'bookmark-outline', label: 'Bài học yêu thích', onPress: () => router.push('/wishlist-lessons') },
    { icon: 'ribbon-outline', label: 'Chứng chỉ', onPress: () => router.push('/certificates') },
    { icon: 'notifications-outline', label: 'Thông báo', onPress: () => router.push('/notifications') },
    { icon: 'help-circle-outline', label: 'Câu hỏi thường gặp', onPress: () => router.push('/faq') },
  ];

  return (
    <ScrollView style={styles.container}>
      {/* Profile header */}
      <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={styles.header}>
        <BounceIn delay={100}>
          <Avatar.Image size={72} source={getAssetUrl(user?.avatarUrl) ? { uri: getAssetUrl(user?.avatarUrl)! } : require('../../assets/images/icon.png')} />
        </BounceIn>
        <FadeSection delay={200}>
          <Text style={styles.name}>{user?.name || 'Người dùng'}</Text>
          <Text style={styles.email}>{user?.email}</Text>
        </FadeSection>
      </LinearGradient>

      {/* Menu items */}
      <View style={styles.menu}>
        {menuItems.map((item, i) => (
          <StaggerItem key={i} index={i} delay={60}>
            <ScalePress>
              <TouchableOpacity style={styles.menuItem} onPress={item.onPress} activeOpacity={0.7}>
                <Ionicons name={item.icon as any} size={22} color={Colors.text} />
                <Text style={styles.menuLabel}>{item.label}</Text>
                <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
              </TouchableOpacity>
            </ScalePress>
          </StaggerItem>
        ))}
      </View>

      {/* Logout */}
      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={22} color={Colors.error} />
        <Text style={styles.logoutText}>Đăng xuất</Text>
      </TouchableOpacity>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background, gap: Spacing.md },
  emptyText: { color: Colors.textMuted, fontSize: FontSize.md },
  loginBtn: { backgroundColor: Colors.primary, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, borderRadius: Radius.lg },
  loginBtnText: { color: '#fff', fontWeight: '700' },
  header: { paddingTop: 60, paddingBottom: Spacing.lg, alignItems: 'center' },
  name: { color: '#fff', fontSize: FontSize.xl, fontWeight: '800', marginTop: Spacing.md },
  email: { color: 'rgba(255,255,255,0.7)', fontSize: FontSize.sm, marginTop: 2 },
  menu: { marginTop: Spacing.lg, marginHorizontal: Spacing.lg, backgroundColor: Colors.surface, borderRadius: Radius.md, overflow: 'hidden' },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingVertical: Spacing.base, paddingHorizontal: Spacing.base, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  menuLabel: { flex: 1, color: Colors.text, fontSize: FontSize.md, fontWeight: '500' },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, marginTop: Spacing.lg, marginHorizontal: Spacing.lg, backgroundColor: Colors.surface, borderRadius: Radius.md, paddingVertical: Spacing.base, paddingHorizontal: Spacing.base },
  logoutText: { color: Colors.error, fontSize: FontSize.md, fontWeight: '600' },
});


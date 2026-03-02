import React, { useState } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity } from 'react-native';
import { Text, TextInput } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useRegisterMutation } from '../../src/features/auth/authApi';
import { setCredentials } from '../../src/features/auth/authSlice';
import { baseApi } from '../../src/store/baseApi';
import { useAppDispatch } from '../../src/store/store';
import { storage } from '../../src/utils/storage';
import { Colors, Spacing, Radius, FontSize } from '../../src/constants/theme';
import Toast from 'react-native-toast-message';

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [register, { isLoading }] = useRegisterMutation();
  const dispatch = useAppDispatch();

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      Toast.show({ type: 'error', text1: 'Vui lòng điền đầy đủ thông tin' });
      return;
    }
    try {
      const res = await register({ name: name.trim(), email: email.trim(), password }).unwrap();
      await storage.setToken(res.data.accessToken);
      await storage.setRefreshToken(res.data.refreshToken);
      dispatch(setCredentials(res.data));
      dispatch(baseApi.util.invalidateTags([
        'Course', 'Lesson', 'Material', 'Category', 'Instructor',
        'Cart', 'Order', 'Wishlist', 'Review', 'Discussion',
        'Note', 'Quiz', 'Notification', 'Progress', 'Certificate', 'Chat', 'Profile',
      ]));
      router.replace('/(tabs)');
    } catch (err: any) {
      Toast.show({ type: 'error', text1: 'Đăng ký thất bại', text2: err?.data?.message || 'Vui lòng thử lại' });
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.title}>Tạo tài khoản</Text>
          <Text style={styles.subtitle}>Đăng ký miễn phí và bắt đầu học ngay</Text>
        </View>

        <View style={styles.form}>
          <TextInput label="Họ tên" value={name} onChangeText={setName} mode="outlined"
            left={<TextInput.Icon icon="account" />} style={styles.input} outlineStyle={styles.outline}
            textColor={Colors.text} theme={{ colors: { onSurfaceVariant: Colors.textSecondary } }} />
          <TextInput label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none"
            mode="outlined" left={<TextInput.Icon icon="email" />} style={styles.input} outlineStyle={styles.outline}
            textColor={Colors.text} theme={{ colors: { onSurfaceVariant: Colors.textSecondary } }} />
          <TextInput label="Mật khẩu" value={password} onChangeText={setPassword} secureTextEntry={!showPw} mode="outlined"
            left={<TextInput.Icon icon="lock" />} right={<TextInput.Icon icon={showPw ? 'eye-off' : 'eye'} onPress={() => setShowPw(!showPw)} />}
            style={styles.input} outlineStyle={styles.outline}
            textColor={Colors.text} theme={{ colors: { onSurfaceVariant: Colors.textSecondary } }} />

          <TouchableOpacity onPress={handleRegister} disabled={isLoading} activeOpacity={0.8}>
            <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={styles.btn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
              <Text style={styles.btnText}>{isLoading ? 'Đang xử lý...' : 'Đăng ký'}</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.back()} style={styles.row}>
            <Text style={styles.linkText}>Đã có tài khoản? </Text>
            <Text style={[styles.linkText, { color: Colors.primary, fontWeight: '700' }]}>Đăng nhập</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', padding: Spacing.lg, backgroundColor: Colors.background },
  header: { alignItems: 'center', marginBottom: Spacing.xl },
  title: { fontSize: FontSize.title, fontWeight: '800', color: Colors.text, marginBottom: Spacing.xs },
  subtitle: { fontSize: FontSize.md, color: Colors.textSecondary, textAlign: 'center' },
  form: { gap: Spacing.base },
  input: { backgroundColor: Colors.inputBg },
  outline: { borderColor: Colors.border, borderRadius: Radius.md },
  btn: { height: 52, borderRadius: Radius.xl, justifyContent: 'center', alignItems: 'center', marginTop: Spacing.sm },
  btnText: { color: Colors.white, fontSize: FontSize.lg, fontWeight: '700' },
  row: { flexDirection: 'row', justifyContent: 'center', marginTop: Spacing.base },
  linkText: { fontSize: FontSize.md, color: Colors.textSecondary },
});


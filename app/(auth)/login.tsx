import React, { useState } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity } from 'react-native';
import { Text, TextInput, Button } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useLoginMutation } from '../../src/features/auth/authApi';
import { setCredentials } from '../../src/features/auth/authSlice';
import { baseApi } from '../../src/store/baseApi';
import { useAppDispatch } from '../../src/store/store';
import { storage } from '../../src/utils/storage';
import { Colors, Spacing, Radius, FontSize } from '../../src/constants/theme';
import Toast from 'react-native-toast-message';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [login, { isLoading }] = useLoginMutation();
  const dispatch = useAppDispatch();

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Toast.show({ type: 'error', text1: 'Vui lòng nhập email và mật khẩu' });
      return;
    }
    try {
      const res = await login({ email: email.trim(), password }).unwrap();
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
      Toast.show({ type: 'error', text1: 'Đăng nhập thất bại', text2: err?.data?.message || 'Sai email hoặc mật khẩu' });
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={styles.logoCircle}>
            <Text style={styles.logoText}>📚</Text>
          </LinearGradient>
          <Text style={styles.title}>LMS Learning</Text>
          <Text style={styles.subtitle}>Đăng nhập để bắt đầu học</Text>
        </View>

        <View style={styles.form}>
          <TextInput
            label="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            mode="outlined"
            left={<TextInput.Icon icon="email" />}
            style={styles.input}
            outlineStyle={styles.inputOutline}
            textColor={Colors.text}
            theme={{ colors: { onSurfaceVariant: Colors.textSecondary } }}
          />
          <TextInput
            label="Mật khẩu"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            mode="outlined"
            left={<TextInput.Icon icon="lock" />}
            right={<TextInput.Icon icon={showPassword ? 'eye-off' : 'eye'} onPress={() => setShowPassword(!showPassword)} />}
            style={styles.input}
            outlineStyle={styles.inputOutline}
            textColor={Colors.text}
            theme={{ colors: { onSurfaceVariant: Colors.textSecondary } }}
          />

          <TouchableOpacity onPress={handleLogin} disabled={isLoading} activeOpacity={0.8}>
            <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={styles.loginBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
              <Text style={styles.loginBtnText}>{isLoading ? 'Đang đăng nhập...' : 'Đăng nhập'}</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.push('/(auth)/register')} style={styles.registerRow}>
            <Text style={styles.registerText}>Chưa có tài khoản? </Text>
            <Text style={[styles.registerText, { color: Colors.primary, fontWeight: '700' }]}>Đăng ký</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', padding: Spacing.lg, backgroundColor: Colors.background },
  header: { alignItems: 'center', marginBottom: Spacing.xl },
  logoCircle: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.base },
  logoText: { fontSize: 36 },
  title: { fontSize: FontSize.hero, fontWeight: '800', color: Colors.text, marginBottom: Spacing.xs },
  subtitle: { fontSize: FontSize.base, color: Colors.textSecondary },
  form: { gap: Spacing.base },
  input: { backgroundColor: Colors.inputBg },
  inputOutline: { borderColor: Colors.border, borderRadius: Radius.md },
  loginBtn: { height: 52, borderRadius: Radius.xl, justifyContent: 'center', alignItems: 'center', marginTop: Spacing.sm },
  loginBtnText: { color: Colors.white, fontSize: FontSize.lg, fontWeight: '700' },
  registerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: Spacing.base },
  registerText: { fontSize: FontSize.md, color: Colors.textSecondary },
});


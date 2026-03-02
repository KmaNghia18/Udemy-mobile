import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Text, TextInput, Avatar } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useGetProfileQuery, useUpdateProfileMutation, useUpdateAvatarMutation, useRemoveAvatarMutation } from '../src/features/user/userApi';
import { getAssetUrl } from '../src/constants/api';
import { useAppDispatch } from '../src/store/store';
import { setUser } from '../src/features/auth/authSlice';
import { Colors, Spacing, Radius, FontSize } from '../src/constants/theme';
import Toast from 'react-native-toast-message';

export default function EditProfileScreen() {
  const { data } = useGetProfileQuery();
  const [updateProfile, { isLoading: saving }] = useUpdateProfileMutation();
  const [updateAvatar] = useUpdateAvatarMutation();
  const [removeAvatar] = useRemoveAvatarMutation();
  const dispatch = useAppDispatch();

  const profile = data?.data;
  const [name, setName] = useState('');

  useEffect(() => { if (profile) setName(profile.name); }, [profile]);

  const handleSave = async () => {
    if (!name.trim()) return;
    try {
      const res = await updateProfile({ name: name.trim() }).unwrap();
      dispatch(setUser(res.data as any));
      Toast.show({ type: 'success', text1: 'Cập nhật thành công' });
      router.back();
    } catch (err: any) {
      Toast.show({ type: 'error', text1: 'Lỗi', text2: err?.data?.message });
    }
  };

  const handlePickAvatar = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.8 });
    if (result.canceled) return;
    const uri = result.assets[0].uri;
    const formData = new FormData();
    formData.append('avatar', { uri, name: 'avatar.jpg', type: 'image/jpeg' } as any);
    try {
      const res = await updateAvatar(formData).unwrap();
      dispatch(setUser(res.data as any));
      Toast.show({ type: 'success', text1: 'Đổi avatar thành công' });
    } catch (err: any) {
      Toast.show({ type: 'error', text1: 'Lỗi upload', text2: err?.data?.message });
    }
  };

  const handleRemoveAvatar = () => {
    Alert.alert('Xóa avatar?', '', [
      { text: 'Hủy' },
      { text: 'Xóa', style: 'destructive', onPress: async () => {
        await removeAvatar().unwrap();
        Toast.show({ type: 'success', text1: 'Đã xóa avatar' });
      }},
    ]);
  };

  return (
    <View style={s.container}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()}><Ionicons name="arrow-back" size={22} color={Colors.text} /></TouchableOpacity>
        <Text style={s.title}>✏️ Chỉnh sửa hồ sơ</Text>
        <View style={{ width: 22 }} />
      </View>

      <View style={s.avatarSection}>
        <Avatar.Image size={100} source={getAssetUrl(profile?.avatarUrl) ? { uri: getAssetUrl(profile?.avatarUrl)! } : require('../assets/images/icon.png')} />
        <View style={s.avatarBtns}>
          <TouchableOpacity onPress={handlePickAvatar} style={s.avatarBtn}>
            <Ionicons name="camera-outline" size={18} color={Colors.primary} />
            <Text style={s.avatarBtnText}>Đổi ảnh</Text>
          </TouchableOpacity>
          {profile?.avatarUrl && (
            <TouchableOpacity onPress={handleRemoveAvatar} style={s.avatarBtn}>
              <Ionicons name="trash-outline" size={18} color={Colors.error} />
              <Text style={[s.avatarBtnText, { color: Colors.error }]}>Xóa</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={s.form}>
        <Text style={s.label}>Họ tên</Text>
        <TextInput label="" value={name} onChangeText={setName} mode="outlined"
          style={s.input} outlineStyle={s.outline} textColor={Colors.text}
          theme={{ colors: { onSurfaceVariant: Colors.textSecondary } }} />

        <Text style={s.label}>Email</Text>
        <TextInput label="" value={profile?.email || ''} mode="outlined" disabled
          style={s.input} outlineStyle={s.outline} textColor={Colors.textMuted}
          theme={{ colors: { onSurfaceVariant: Colors.textSecondary } }} />

        <TouchableOpacity onPress={handleSave} disabled={saving} activeOpacity={0.8} style={{ marginTop: Spacing.lg }}>
          <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={s.saveBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
            <Text style={s.saveBtnText}>{saving ? 'Đang lưu...' : 'Lưu thay đổi'}</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 55, paddingHorizontal: Spacing.lg, paddingBottom: Spacing.md },
  title: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.text },
  avatarSection: { alignItems: 'center', marginTop: Spacing.lg, gap: Spacing.md },
  avatarBtns: { flexDirection: 'row', gap: Spacing.lg },
  avatarBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  avatarBtnText: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: '600' },
  form: { paddingHorizontal: Spacing.lg, marginTop: Spacing.xl },
  label: { fontSize: FontSize.sm, color: Colors.textSecondary, marginBottom: 4, marginTop: Spacing.md },
  input: { backgroundColor: Colors.inputBg },
  outline: { borderColor: Colors.border, borderRadius: Radius.md },
  saveBtn: { height: 50, borderRadius: Radius.xl, justifyContent: 'center', alignItems: 'center' },
  saveBtnText: { color: '#fff', fontSize: FontSize.lg, fontWeight: '700' },
});


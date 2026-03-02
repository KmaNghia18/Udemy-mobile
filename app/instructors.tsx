import React from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { Text } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useGetInstructorsQuery } from '../src/features/courses/courseApi';
import { getAssetUrl } from '../src/constants/api';
import { Colors, Spacing, FontSize, Radius } from '../src/constants/theme';
import { useCreateConversationMutation } from '../src/features/chat/chatApi';

export default function InstructorsScreen() {
  const { data, isLoading } = useGetInstructorsQuery();
  const instructors = (data?.data || []).filter(i => i.approved);
  const [createConv] = useCreateConversationMutation();

  return (
    <View style={s.container}>
      <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={s.header}>
        <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={s.title}>Giảng viên</Text>
      </LinearGradient>

      <FlatList
        data={instructors}
        keyExtractor={i => i.id}
        contentContainerStyle={{ paddingVertical: Spacing.sm }}
        renderItem={({ item }) => (
          <TouchableOpacity style={s.row} activeOpacity={0.7} onPress={() => router.push(`/instructor/${item.id}`)}>
            <Image
              source={getAssetUrl(item.user?.avatarUrl) || require('../assets/images/icon.png')}
              style={s.avatar}
              cachePolicy="none"
            />
            <View style={s.info}>
              <Text style={s.name} numberOfLines={1}>{item.user?.name || 'Giảng viên'}</Text>
              <Text style={s.bio} numberOfLines={1}>{item.bio || 'Giảng viên'}</Text>
            </View>
            <TouchableOpacity onPress={async () => {
              try {
                const res = await createConv({ instructorId: item.id }).unwrap();
                router.push(`/chat/${res.data.id}`);
              } catch {}
            }}>
              <Ionicons name="ellipsis-vertical" size={20} color={Colors.textMuted} />
            </TouchableOpacity>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={s.empty}>{isLoading ? 'Đang tải...' : 'Chưa có giảng viên nào'}</Text>
        }
      />
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 55, paddingBottom: Spacing.md, paddingHorizontal: Spacing.lg, flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  backBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: FontSize.xl, fontWeight: '800', color: '#fff' },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: Colors.border },
  info: { flex: 1, marginLeft: Spacing.md },
  name: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text },
  bio: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 2 },
  empty: { color: Colors.textMuted, textAlign: 'center', paddingVertical: 60 },
});

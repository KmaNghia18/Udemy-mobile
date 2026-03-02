import { Tabs, router } from 'expo-router';
import { TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../src/constants/theme';

export default function TabLayout() {
  return (
    <>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: Colors.primary,
          tabBarInactiveTintColor: Colors.textMuted,
          tabBarStyle: {
            backgroundColor: Colors.surface,
            borderTopColor: Colors.border,
            borderTopWidth: 0.5,
            height: 60,
            paddingBottom: 8,
            paddingTop: 4,
          },
          tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        }}
      >
        <Tabs.Screen name="index" options={{
          title: 'Trang chủ',
          tabBarIcon: ({ color, size }) => <Ionicons name="home" size={size} color={color} />,
        }} />
        <Tabs.Screen name="search" options={{
          title: 'Tìm kiếm',
          tabBarIcon: ({ color, size }) => <Ionicons name="search" size={size} color={color} />,
        }} />
        <Tabs.Screen name="my-courses" options={{
          title: 'Học tập',
          tabBarIcon: ({ color, size }) => <Ionicons name="book" size={size} color={color} />,
        }} />
        <Tabs.Screen name="chat" options={{
          title: 'Tin nhắn',
          tabBarIcon: ({ color, size }) => <Ionicons name="chatbubbles" size={size} color={color} />,
        }} />
        <Tabs.Screen name="profile" options={{
          title: 'Tài khoản',
          tabBarIcon: ({ color, size }) => <Ionicons name="person" size={size} color={color} />,
        }} />
      </Tabs>

      {/* Floating AI Chatbot Button */}
      <TouchableOpacity style={s.fab} onPress={() => router.push('/chatbot')} activeOpacity={0.8}>
        <LinearGradient colors={['#667eea', '#764ba2']} style={s.fabGradient}>
          <Ionicons name="sparkles" size={24} color="#fff" />
        </LinearGradient>
      </TouchableOpacity>
    </>
  );
}

const s = StyleSheet.create({
  fab: {
    position: 'absolute',
    bottom: 75,
    right: 16,
    zIndex: 100,
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  fabGradient: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

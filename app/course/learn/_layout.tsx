import { Stack } from 'expo-router';
import { Colors } from '../../../src/constants/theme';

export default function LearnLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Colors.background } }}>
      <Stack.Screen name="[id]" />
    </Stack>
  );
}

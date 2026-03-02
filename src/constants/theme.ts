export const Colors = {
  // Primary gradient
  primary: '#667eea',
  primaryDark: '#764ba2',
  accent: '#f093fb',

  // Backgrounds
  background: '#f5f5fa',
  surface: '#ffffff',
  surfaceLight: '#eef0f8',
  card: '#ffffff',

  // Text
  text: '#1a1a2e',
  textSecondary: '#5a5a72',
  textMuted: '#9a9ab0',

  // Semantic
  success: '#52c41a',
  warning: '#faad14',
  error: '#ff4d4f',
  info: '#1890ff',

  // UI
  border: '#e0e0ea',
  inputBg: '#f0f0f5',
  white: '#ffffff',
  black: '#000000',

  // Stars
  star: '#ffd700',

  // Gradient stops for LinearGradient
  gradient: ['#667eea', '#764ba2'] as const,
  gradientAccent: ['#f093fb', '#f5576c'] as const,
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  round: 9999,
};

export const FontSize = {
  xs: 10,
  sm: 12,
  md: 14,
  base: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  title: 28,
  hero: 32,
};

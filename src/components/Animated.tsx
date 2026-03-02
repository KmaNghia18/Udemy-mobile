import React, { useEffect } from 'react';
import { ViewStyle, StyleProp } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withDelay,
  FadeIn,
  FadeInDown,
  FadeInUp,
  FadeInLeft,
  FadeInRight,
  FadeOut,
  SlideInDown,
  SlideInRight,
  SlideOutRight,
  SlideOutLeft,
  ZoomIn,
  ZoomOut,
  LinearTransition,
  Easing,
} from 'react-native-reanimated';

// ── Re-export layout animations for convenience ──────────────────────────────
export {
  FadeIn,
  FadeInDown,
  FadeInUp,
  FadeInLeft,
  FadeInRight,
  FadeOut,
  SlideInDown,
  SlideInRight,
  SlideOutRight,
  SlideOutLeft,
  ZoomIn,
  ZoomOut,
  LinearTransition,
};

// ── Staggered fade-in item ───────────────────────────────────────────────────
// Use: wrap list items, pass index for stagger effect
interface StaggerItemProps {
  index: number;
  delay?: number; // ms per item, default 80
  duration?: number;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function StaggerItem({ index, delay = 80, duration = 400, children, style }: StaggerItemProps) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(20);

  useEffect(() => {
    opacity.value = withDelay(index * delay, withTiming(1, { duration }));
    translateY.value = withDelay(index * delay, withTiming(0, { duration, easing: Easing.out(Easing.cubic) }));
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return <Animated.View style={[animStyle, style]}>{children}</Animated.View>;
}

// ── Scale-on-press wrapper ───────────────────────────────────────────────────
interface ScalePressProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  scaleValue?: number;
}

export function ScalePress({ children, style, onPress, scaleValue = 0.96 }: ScalePressProps) {
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      style={[animStyle, style]}
      onTouchStart={() => { scale.value = withSpring(scaleValue, { damping: 15, stiffness: 200 }); }}
      onTouchEnd={() => { scale.value = withSpring(1, { damping: 15, stiffness: 200 }); }}
      onTouchCancel={() => { scale.value = withSpring(1); }}
    >
      {children}
    </Animated.View>
  );
}

// ── Fade-in section ──────────────────────────────────────────────────────────
// Use: wrap sections on home/detail pages
interface FadeSectionProps {
  delay?: number;
  duration?: number;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
}

export function FadeSection({ delay = 0, duration = 500, children, style, direction = 'up' }: FadeSectionProps) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(direction === 'up' ? 30 : direction === 'down' ? -30 : 0);
  const translateX = useSharedValue(direction === 'left' ? 30 : direction === 'right' ? -30 : 0);

  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, { duration }));
    translateY.value = withDelay(delay, withTiming(0, { duration, easing: Easing.out(Easing.cubic) }));
    translateX.value = withDelay(delay, withTiming(0, { duration, easing: Easing.out(Easing.cubic) }));
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }, { translateX: translateX.value }],
  }));

  return <Animated.View style={[animStyle, style]}>{children}</Animated.View>;
}

// ── Animated progress bar ────────────────────────────────────────────────────
interface AnimatedProgressProps {
  progress: number; // 0-100
  height?: number;
  color?: string;
  backgroundColor?: string;
  delay?: number;
}

export function AnimatedProgress({ progress, height = 6, color = '#6C63FF', backgroundColor = '#2a2d3e', delay = 300 }: AnimatedProgressProps) {
  const width = useSharedValue(0);

  useEffect(() => {
    width.value = withDelay(delay, withTiming(progress, { duration: 800, easing: Easing.out(Easing.cubic) }));
  }, [progress]);

  const barStyle = useAnimatedStyle(() => ({
    width: `${width.value}%`,
    height,
    backgroundColor: color,
    borderRadius: height / 2,
  }));

  return (
    <Animated.View style={{ height, backgroundColor, borderRadius: height / 2, overflow: 'hidden' }}>
      <Animated.View style={barStyle} />
    </Animated.View>
  );
}

// ── Pulse animation (for typing indicators, loading dots) ────────────────────
interface PulseProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  duration?: number;
}

export function Pulse({ children, style, duration = 1000 }: PulseProps) {
  const opacity = useSharedValue(1);

  useEffect(() => {
    const animate = () => {
      opacity.value = withTiming(0.3, { duration: duration / 2 }, () => {
        opacity.value = withTiming(1, { duration: duration / 2 });
      });
    };
    animate();
    const interval = setInterval(animate, duration);
    return () => clearInterval(interval);
  }, []);

  const animStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return <Animated.View style={[animStyle, style]}>{children}</Animated.View>;
}

// ── Bounce animation ─────────────────────────────────────────────────────────
interface BounceInProps {
  delay?: number;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function BounceIn({ delay = 0, children, style }: BounceInProps) {
  const scale = useSharedValue(0);

  useEffect(() => {
    scale.value = withDelay(delay, withSpring(1, { damping: 12, stiffness: 150 }));
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return <Animated.View style={[animStyle, style]}>{children}</Animated.View>;
}

// ── Skeleton shimmer placeholder ─────────────────────────────────────────────
interface SkeletonProps {
  width: number | string;
  height: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
}

export function Skeleton({ width, height, borderRadius = 8, style }: SkeletonProps) {
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    const animate = () => {
      opacity.value = withTiming(0.7, { duration: 800 }, () => {
        opacity.value = withTiming(0.3, { duration: 800 });
      });
    };
    animate();
    const interval = setInterval(animate, 1600);
    return () => clearInterval(interval);
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    width: width as any,
    height,
    borderRadius,
    backgroundColor: '#2a2d3e',
  }));

  return <Animated.View style={[animStyle, style]} />;
}

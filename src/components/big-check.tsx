import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { Icon } from '@/components/ui/icon';
import { useTheme } from '@/hooks/use-theme';

const sizes = { primary: 112, mint: 96 };

/** A check that pops in, with a ring that grows and fades behind it. */
export function BigCheck({ variant = 'primary' }: { variant?: 'primary' | 'mint' }) {
  const theme = useTheme();
  const check = useSharedValue(0);
  const ring = useSharedValue(0);
  const isMint = variant === 'mint';
  const size = sizes[variant];
  const circle = { width: size, height: size, borderRadius: size / 2 };

  useEffect(() => {
    check.set(withSpring(1, { damping: 11, stiffness: 150 }));
    ring.set(withDelay(180, withTiming(1, { duration: 900, easing: Easing.out(Easing.cubic) })));
  }, [check, ring]);

  const checkStyle = useAnimatedStyle(() => ({ transform: [{ scale: check.get() }] }));
  const ringStyle = useAnimatedStyle(() => ({
    opacity: 1 - ring.get(),
    transform: [{ scale: 1 + ring.get() }],
  }));

  return (
    <View style={{ width: size, height: size }}>
      <Animated.View
        style={[styles.ring, circle, { backgroundColor: theme.brandMint }, ringStyle]}
      />
      <Animated.View
        style={[
          styles.circle,
          circle,
          { backgroundColor: isMint ? theme.bgMint : theme.brandPrimary },
          checkStyle,
        ]}>
        <Icon name="check" size={isMint ? 48 : 52} color={isMint ? 'textHeading' : 'textOnDark'} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
  },
});

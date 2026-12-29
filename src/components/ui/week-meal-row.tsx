import * as Haptics from 'expo-haptics';
import { Image, type ImageProps } from 'expo-image';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import { createStore } from '@/lib/store';

import { Icon } from './icon';
import { LockBadge } from './lock-badge';

type WeekMealRowProps = {
  meal: string;
  name: string;
  detail: string;
  photo?: ImageProps['source'];
  isLocked?: boolean;
  /** Plays the press and hold animation once, until someone has done it themselves. */
  showsHold?: boolean;
  onPress?: () => void;
  onLongPress?: () => void;
  onSwap?: () => void;
};

const holdHint = createStore({ isLearned: false }, 'hold-hint');
/** Once each time the app opens is enough. */
let isShown = false;

/** A normal tap ends before this, so it does not start the fill. */
const tapTime = 90;
const holdTime = 420;
const release = { duration: 220, easing: Easing.out(Easing.cubic) };

/** One planned meal in the week view. It sinks in and fills up while it is held. */
export function WeekMealRow({
  meal,
  name,
  detail,
  photo,
  isLocked = false,
  showsHold = false,
  onPress,
  onLongPress,
  onSwap,
}: WeekMealRowProps) {
  const theme = useTheme();
  const hold = useSharedValue(0);

  useEffect(() => {
    if (!showsHold || isShown || holdHint.get().isLearned) return;
    isShown = true;
    hold.set(withDelay(900, withSequence(withTiming(1, { duration: 550 }), withTiming(0, release))));
  }, [hold, showsHold]);

  const rowStyle = useAnimatedStyle(() => ({ transform: [{ scale: 1 - hold.get() * 0.04 }] }));
  const fillStyle = useAnimatedStyle(() => ({ width: `${hold.get() * 100}%` }));

  const handleLongPress = () => {
    hold.set(withTiming(0, release));
    holdHint.set({ isLearned: true });
    // Phones without a vibration motor and some browsers refuse this. The menu opens anyway.
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    onLongPress?.();
  };

  return (
    <Animated.View style={[styles.row, rowStyle]}>
      <View pointerEvents="none" style={styles.fillClip}>
        <Animated.View style={[styles.fill, { backgroundColor: theme.bgMint }, fillStyle]} />
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${meal}${isLocked ? ', locked' : ''}: ${name}, ${detail}`}
        accessibilityHint="Press and hold to lock, save or skip"
        delayLongPress={tapTime + holdTime}
        onPress={onPress}
        onLongPress={onLongPress && handleLongPress}
        onPressIn={() =>
          hold.set(withDelay(tapTime, withTiming(1, { duration: holdTime, easing: Easing.linear })))
        }
        onPressOut={() => hold.set(withTiming(0, release))}
        style={styles.meal}>
        <View>
          <Image source={photo} style={[styles.photo, { backgroundColor: theme.bgMint }]} />
          {isLocked && <LockBadge size={28} />}
        </View>
        <View style={styles.text}>
          <ThemedText type="caption" themeColor="textAccent">
            {isLocked ? `${meal}, locked` : meal}
          </ThemedText>
          <ThemedText type="labelL" themeColor="textInk">
            {name}
          </ThemedText>
          <ThemedText type="bodyM" themeColor="textMuted">
            {detail}
          </ThemedText>
        </View>
      </Pressable>
      {onSwap && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Swap ${name}`}
          hitSlop={12}
          onPress={onSwap}
          style={({ pressed }) => pressed && styles.pressed}>
          <Icon name="swap" size={24} color="textMuted" />
        </Pressable>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  // Reaches a little past the row, so the fill has room around the photo and text.
  fillClip: {
    position: 'absolute',
    top: -6,
    bottom: -6,
    left: -8,
    right: -8,
    borderRadius: 18,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
  meal: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  photo: {
    width: 80,
    height: 80,
    borderRadius: 12,
  },
  text: {
    flex: 1,
    gap: 4,
  },
  pressed: {
    opacity: 0.7,
  },
});

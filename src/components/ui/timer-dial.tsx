import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { ThemedText } from '@/components/themed-text';
import { Brand, Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTheme } from '@/hooks/use-theme';

import { Icon } from './icon';

type TimerDialProps = {
  /** Such as "9:12". */
  time: string;
  /** Under the time, such as "Pasta". */
  label?: string;
  /** From 0 at the start to 1 when the time is up. */
  progress: number;
  state: 'ready' | 'running' | 'paused' | 'done';
};

const potSize = 140;
const wave = 70;
const waveHeight = 10;
/** A little broth at the bottom before it starts. */
const lowest = 0.1;

const palette = {
  light: { pot: Brand.textOnDark, broth: Brand.mint, bubble: Brand.textOnDark, text: Brand.pine },
  dark: {
    pot: Colors.dark.bgSurface,
    broth: Colors.dark.brandPine,
    bubble: Colors.dark.brandBright,
    text: Colors.dark.textOnDark,
  },
};

// Two waves wider than the pot, so it can move one wave to the left and start over unseen.
const wavePath = (() => {
  const count = potSize / wave + 1;
  let path = `M0 ${waveHeight / 2}`;
  for (let index = 0; index < count; index++) {
    path += ` q${wave / 4} ${-waveHeight / 2} ${wave / 2} 0 t${wave / 2} 0`;
  }
  return `${path} V${potSize + waveHeight} H0 Z`;
})();

const bubbles = [
  { left: 34, size: 8, delay: 0, duration: 2300 },
  { left: 62, size: 5, delay: 700, duration: 1900 },
  { left: 82, size: 10, delay: 1300, duration: 2700 },
  { left: 106, size: 6, delay: 400, duration: 2100 },
];

type BubbleProps = (typeof bubbles)[number] & { color: string };

function Bubble({ left, size: width, delay, duration, color }: BubbleProps) {
  const rise = useSharedValue(0);

  useEffect(() => {
    rise.set(withDelay(delay, withRepeat(withTiming(1, { duration, easing: Easing.in(Easing.quad) }), -1)));
    return () => cancelAnimation(rise);
  }, [delay, duration, rise]);

  const style = useAnimatedStyle(() => {
    const value = rise.get();
    return {
      opacity: value < 0.15 ? value / 0.15 : 1 - value,
      transform: [{ translateY: -value * 50 }, { scale: 0.6 + value * 0.5 }],
    };
  });

  return (
    <Animated.View
      style={[styles.bubble, { left, width, height: width, borderRadius: width / 2, backgroundColor: color },
        style,
      ]}
    />
  );
}

/** A pot seen from above the counter. It fills up and simmers while the time runs. */
export function TimerDial({ time, label, progress, state }: TimerDialProps) {
  const theme = useTheme();
  const colors = palette[useColorScheme() === 'dark' ? 'dark' : 'light'];
  const isRunning = state === 'running';
  const isDone = state === 'done';
  const level = useSharedValue(progress);
  const drift = useSharedValue(0);
  const shake = useSharedValue(0);
  const check = useSharedValue(isDone ? 1 : 0);

  useEffect(() => {
    level.set(withTiming(progress, { duration: isRunning ? 300 : 700, easing: Easing.linear }));
  }, [isRunning, level, progress]);

  useEffect(() => {
    if (!isRunning) return;
    drift.set(0);
    drift.set(withRepeat(withTiming(1, { duration: 2400, easing: Easing.linear }), -1));
    return () => cancelAnimation(drift);
  }, [drift, isRunning]);

  useEffect(() => {
    check.set(isDone ? withSpring(1, { damping: 10, stiffness: 160 }) : 0);
    if (!isDone) return;
    // Rattles like an old kitchen timer.
    const swing = (value: number) => withTiming(value, { duration: 55 });
    shake.set(withRepeat(withSequence(swing(1), swing(-1), swing(1), swing(0), withDelay(260, swing(0))), 3));
  }, [check, isDone, shake]);

  const liquidStyle = useAnimatedStyle(() => {
    const height = lowest + (1 - lowest) * level.get();
    return {
      transform: [
        { translateX: -drift.get() * wave },
        { translateY: (1 - height) * potSize - waveHeight * level.get() },
      ],
    };
  });
  const dialStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${shake.get() * 5}deg` }] }));
  const checkStyle = useAnimatedStyle(() => ({ transform: [{ scale: check.get() }] }));

  return (
    <Animated.View
      accessible
      accessibilityRole="timer"
      accessibilityLabel={[label, isDone ? 'Time’s up' : `${time} left`].filter(Boolean).join(', ')}
      style={[styles.pot, { borderColor: theme.brandPrimary, backgroundColor: colors.pot }, dialStyle]}>
      <Animated.View style={[styles.liquid, liquidStyle]}>
        <Svg width={potSize + wave} height={potSize + waveHeight}>
          <Path d={wavePath} fill={colors.broth} />
        </Svg>
      </Animated.View>
      {isRunning && bubbles.map((bubble) => (
        <Bubble key={bubble.left} {...bubble} color={colors.bubble} />
      ))}
      {isDone && (
        <Animated.View style={[styles.check, { backgroundColor: theme.brandPrimary }, checkStyle]}>
          <Icon name="check" size={22} color="textOnDark" />
        </Animated.View>
      )}
      <ThemedText type={isDone ? 'titleM' : 'displayL'} style={[styles.time, { color: colors.text }]}>
        {isDone ? 'Time’s up' : time}
      </ThemedText>
      {label && (
        <ThemedText type="labelM" style={[styles.label, { color: colors.text }]}>
          {label}
        </ThemedText>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  pot: {
    width: potSize + 6,
    height: potSize + 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderRadius: potSize,
    overflow: 'hidden',
  },
  liquid: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  bubble: {
    position: 'absolute',
    bottom: 10,
  },
  check: {
    padding: 7,
    marginBottom: 6,
    borderRadius: 100,
  },
  time: {
    // Every digit is as wide as the next, so the time does not jump around.
    fontVariant: ['tabular-nums'],
  },
  label: {
    maxWidth: potSize - 32,
    textAlign: 'center',
  },
});

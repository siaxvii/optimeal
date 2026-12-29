import { useEffect, type ReactNode } from 'react';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

export const slideTiming = { duration: 320, easing: Easing.out(Easing.cubic) };
const distance = 36;

type DaySlideProps = {
  /** The side it comes from: 1 for a later day, -1 for an earlier one, 0 to just be there. */
  from: -1 | 0 | 1;
  children: ReactNode;
};

/** Slides the meals of another day in. Give it a key for each day, so it starts again. */
export function DaySlide({ from, children }: DaySlideProps) {
  const progress = useSharedValue(from === 0 ? 1 : 0);

  useEffect(() => {
    progress.set(withTiming(1, slideTiming));
  }, [progress]);

  const style = useAnimatedStyle(() => ({
    opacity: progress.get(),
    transform: [{ translateX: (1 - progress.get()) * from * distance }],
  }));

  return <Animated.View style={style}>{children}</Animated.View>;
}

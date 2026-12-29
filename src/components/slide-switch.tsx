import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

export const slideTiming = { duration: 340, easing: Easing.out(Easing.cubic) };
const pushTiming = { duration: 380, easing: Easing.bezier(0.22, 0.8, 0.24, 1) };

type PageProps = {
  /** Where it is when it appears and where it goes, in pages: -1 is left of the screen, 1 right. */
  from: number;
  to: number;
  edge: number;
  style?: ViewStyle;
  children: ReactNode;
};

function Page({ from, to, edge, style, children }: PageProps) {
  const position = useSharedValue(from);
  const isLeaving = to !== 0;

  useEffect(() => {
    position.set(withTiming(to, pushTiming));
  }, [position, to]);

  const push = useAnimatedStyle(() => ({
    transform: [
      { translateX: `${position.get() * 100}%` },
      { translateX: position.get() * edge * 2 },
    ],
  }));

  return (
    <Animated.View
      aria-hidden={isLeaving}
      pointerEvents={isLeaving ? 'none' : 'auto'}
      style={[style, isLeaving && [styles.leaving, { left: edge, right: edge }], push]}>
      {children}
    </Animated.View>
  );
}

type SlideSwitchProps = {
  /** Which day or tab is shown. A higher number comes in from the right, a lower one from the left. */
  index: number;
  /** For the content, such as its gap. */
  style?: ViewStyle;
  /** Side padding of the screen, so the content moves all the way to the edge. */
  edge?: number;
  children: ReactNode;
};

/** Pushes the old content out on one side while the new content comes in from the other. */
export function SlideSwitch({ index, style, edge = 0, children }: SlideSwitchProps) {
  const [shown, setShown] = useState<{
    id: number;
    index: number;
    /** 1 when the new content comes from the right, -1 from the left. */
    side: number;
    children: ReactNode;
    /** The old content, until it is off the screen. */
    leaving?: ReactNode;
  }>({ id: 0, index, side: 0, children });

  if (index !== shown.index) {
    setShown({
      id: shown.id + 1,
      index,
      side: index > shown.index ? 1 : -1,
      children,
      leaving: shown.children,
    });
  } else if (children !== shown.children) setShown({ ...shown, children });

  const { id, side, leaving } = shown;
  useEffect(() => {
    if (id === 0) return;
    const timer = setTimeout(
      () => setShown((current) => ({ ...current, leaving: undefined })),
      pushTiming.duration + 60
    );
    return () => clearTimeout(timer);
  }, [id]);

  return (
    <View style={[styles.clip, { marginHorizontal: -edge, paddingHorizontal: edge }]}>
      {leaving !== undefined && (
        // The same key as when it came in, so it moves on from where it is.
        <Page key={id - 1} from={0} to={-side} edge={edge} style={style}>
          {leaving}
        </Page>
      )}
      <Page key={id} from={side} to={0} edge={edge} style={style}>
        {children}
      </Page>
    </View>
  );
}

const styles = StyleSheet.create({
  clip: {
    overflow: 'hidden',
  },
  // Out of the layout, so the screen gets the height of the new content.
  leaving: {
    position: 'absolute',
    top: 0,
  },
});

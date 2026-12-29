import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { slideTiming } from '@/components/slide-switch';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

type Box = { x: number; width: number };

type TabItemProps = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  /** Off when the line is drawn by the tabs, so it can slide. */
  hasLine?: boolean;
  onMeasure?: (box: Box) => void;
};

export function TabItem({ label, selected = false, onPress, hasLine = true, onMeasure }: TabItemProps) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="tab"
      aria-selected={selected}
      onPress={onPress}
      onLayout={({ nativeEvent: { layout } }) => onMeasure?.({ x: layout.x, width: layout.width })}
      style={styles.tab}>
      <ThemedText type="labelM" themeColor={selected ? 'textInk' : 'textMuted'}>
        {label}
      </ThemedText>
      <View
        style={[styles.line, selected && hasLine && { backgroundColor: theme.brandPrimary }]}
      />
    </Pressable>
  );
}

function SlidingLine({ x, width }: Box) {
  const theme = useTheme();
  const left = useSharedValue(x);
  const size = useSharedValue(width);

  useEffect(() => {
    left.set(withTiming(x, slideTiming));
    size.set(withTiming(width, slideTiming));
  }, [left, size, x, width]);

  const style = useAnimatedStyle(() => ({
    width: size.get(),
    transform: [{ translateX: left.get() }],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.line, styles.slidingLine, { backgroundColor: theme.brandPrimary }, style]}
    />
  );
}

type TabsProps<T extends string> = {
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  /** For more tabs than fit. They scroll sideways, up to the edges of the screen. */
  scrolls?: boolean;
};

/** Underlined tabs for picking one option, such as Ingredients or Steps. */
export function Tabs<T extends string>({ options, value, onChange, scrolls }: TabsProps<T>) {
  const theme = useTheme();
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const [boxes, setBoxes] = useState<Record<string, Box>>({});
  const box = boxes[value];
  const x = box?.x;

  // Keeps the picked tab in view, with a bit of the one before it.
  useEffect(() => {
    if (x !== undefined) scroller.current?.scrollTo({ x: Math.max(x - peek, 0), animated: true });
  }, [x]);

  const items = (
    <View
      accessibilityRole="tablist"
      style={[styles.tabs, scrolls && styles.wide, { borderBottomColor: theme.lineSubtle }]}>
      {options.map((option) => (
        <TabItem
          key={option}
          label={option}
          selected={option === value}
          hasLine={!box}
          onMeasure={(next) => setBoxes((before) => ({ ...before, [option]: next }))}
          onPress={() => onChange(option)}
        />
      ))}
      {box && <SlidingLine {...box} />}
    </View>
  );

  if (!scrolls) return items;
  return (
    <ScrollView
      ref={scroller}
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroller}
      contentContainerStyle={styles.scrollContent}>
      {items}
    </ScrollView>
  );
}

/** The side padding of the screens with scrolling tabs. */
const edge = 16;
const peek = 72;

const styles = StyleSheet.create({
  tabs: {
    flexDirection: 'row',
    gap: 24,
    borderBottomWidth: 1,
  },
  scroller: {
    flexGrow: 0,
    marginHorizontal: -edge,
  },
  scrollContent: {
    flexGrow: 1,
  },
  wide: {
    flexGrow: 1,
    paddingHorizontal: edge,
  },
  tab: {
    alignItems: 'center',
    gap: 6,
    paddingTop: 16,
  },
  line: {
    alignSelf: 'stretch',
    height: 4,
    borderRadius: 2,
  },
  slidingLine: {
    position: 'absolute',
    left: 0,
    bottom: 0,
  },
});

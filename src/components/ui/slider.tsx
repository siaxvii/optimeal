import { useState } from 'react';
import { Platform, StyleSheet, View, type GestureResponderEvent } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import type { ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type SliderProps = {
  label: string;
  value: number;
  /** Shown after the number, such as "g". */
  unit: string;
  min: number;
  max: number;
  step: number;
  color: ThemeColor;
  onChange: (value: number) => void;
};

const thumbSize = 20;

export function Slider({ label, value, unit, min, max, step, color, onChange }: SliderProps) {
  const theme = useTheme();
  const [width, setWidth] = useState(0);

  const share = Math.min(Math.max((value - min) / (max - min), 0), 1);
  const position = share * Math.max(width - thumbSize, 0);
  const valueText = `${value.toLocaleString('en-US')} ${unit}`;

  const change = (next: number) => {
    const rounded = Math.round(next / step) * step;
    const clamped = Math.min(Math.max(rounded, min), max);
    if (clamped !== value) onChange(clamped);
  };

  const handleTouch = (event: GestureResponderEvent) => {
    if (width <= thumbSize) return;
    const x = event.nativeEvent.locationX - thumbSize / 2;
    change(min + (x / (width - thumbSize)) * (max - min));
  };

  const handleKey = (key: string) => {
    if (key === 'ArrowRight' || key === 'ArrowUp') change(value + step);
    if (key === 'ArrowLeft' || key === 'ArrowDown') change(value - step);
  };

  return (
    <View style={styles.slider}>
      <View style={styles.labels}>
        <ThemedText type="bodyM" themeColor="textMuted">
          {label}
        </ThemedText>
        <ThemedText type="labelM" themeColor="textInk">
          {valueText}
        </ThemedText>
      </View>
      <View
        accessible
        accessibilityLabel={label}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(event) =>
          change(value + (event.nativeEvent.actionName === 'increment' ? step : -step))
        }
        // Phones call this adjustable. Browsers call it a slider and move it with the arrow keys.
        accessibilityRole={Platform.OS === 'web' ? undefined : 'adjustable'}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={valueText}
        {...Platform.select({
          web: {
            role: 'slider' as const,
            tabIndex: 0 as const,
            onKeyDown: (event: { nativeEvent: { key?: string } }) =>
              handleKey(event.nativeEvent.key ?? ''),
          },
        })}
        hitSlop={{ top: 6, bottom: 6 }}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        // Keeps the drag when the finger moves up or down a little inside a scrolling page.
        onResponderTerminationRequest={() => false}
        onResponderGrant={handleTouch}
        onResponderMove={handleTouch}
        style={styles.touchArea}>
        {/* Touches count from the edge of the slider, so nothing inside may catch them. */}
        <View pointerEvents="none" style={[styles.track, { backgroundColor: theme.lineSoft }]}>
          <View
            style={[
              styles.fill,
              { width: position + thumbSize / 2, backgroundColor: theme[color] },
            ]}
          />
        </View>
        <View
          pointerEvents="none"
          style={[
            styles.thumb,
            { left: position, backgroundColor: theme.bgSurface, borderColor: theme[color] },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  slider: {
    gap: 6,
  },
  labels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  touchArea: {
    height: thumbSize,
    justifyContent: 'center',
    cursor: 'pointer',
  },
  track: {
    height: 6,
    borderRadius: 3,
  },
  fill: {
    height: '100%',
    borderRadius: 3,
  },
  thumb: {
    position: 'absolute',
    width: thumbSize,
    height: thumbSize,
    borderWidth: 2,
    borderRadius: thumbSize / 2,
  },
});

import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { slideTiming } from '@/components/slide-switch';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

type BasketProgressProps = {
  inBasket: number;
  total: number;
  /** A button next to the count, such as "Uncheck all". */
  action?: string;
  onAction?: () => void;
};

export function BasketProgress({ inBasket, total, action, onAction }: BasketProgressProps) {
  const theme = useTheme();
  const percent = total > 0 ? Math.min(inBasket / total, 1) * 100 : 0;
  const width = useSharedValue(percent);

  useEffect(() => {
    width.set(withTiming(percent, slideTiming));
  }, [percent, width]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${width.get()}%` }));

  return (
    <View style={[styles.card, { backgroundColor: theme.brandPine }]}>
      <View style={styles.row}>
        <ThemedText type="labelL" themeColor="textOnDark" style={styles.count}>
          {inBasket} of {total} items in your basket
        </ThemedText>
        {action && (
          <Pressable
            accessibilityRole="button"
            hitSlop={12}
            onPress={onAction}
            style={({ pressed }) => pressed && styles.pressed}>
            <ThemedText type="labelM" themeColor="brandMint">
              {action}
            </ThemedText>
          </Pressable>
        )}
      </View>
      <View style={styles.track}>
        <Animated.View
          style={[styles.fill, { backgroundColor: theme.brandBright }, fillStyle]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 10,
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderRadius: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  count: {
    flex: 1,
  },
  pressed: {
    opacity: 0.7,
  },
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ffffff29',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 4,
  },
});

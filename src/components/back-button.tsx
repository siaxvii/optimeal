import type { Href } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { Icon } from '@/components/ui/icon';
import type { ThemeColor } from '@/constants/theme';
import { goBack } from '@/lib/navigation';

type BackButtonProps = {
  /** Where to go when the screen was opened from a link. */
  fallback: Href;
  color?: ThemeColor;
};

/** A 44pt touch target. The arrow lines up with a 24pt screen margin. */
export function BackButton({ fallback, color }: BackButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Back"
      onPress={() => goBack(fallback)}
      style={({ pressed }) => [styles.back, pressed && styles.pressed]}>
      <Icon name="back" color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  back: {
    width: 44,
    height: 44,
    marginLeft: -19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});

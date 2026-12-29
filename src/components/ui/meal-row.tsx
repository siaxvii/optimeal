import { Image, type ImageProps } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

import { Icon } from './icon';

type MealRowProps = {
  /** Which meal this is, such as "Dinner". */
  slot: string;
  name: string;
  meta: string;
  /** Shows a plain mint square when missing. */
  photo?: ImageProps['source'];
  swapIconSize?: number;
  /** Opens the recipe. */
  onPress?: () => void;
  onLongPress?: () => void;
  /** Opens alternatives. The swap button is hidden without it. */
  onSwap?: () => void;
};

export function MealRow({
  slot,
  name,
  meta,
  photo,
  swapIconSize = 20,
  onPress,
  onLongPress,
  onSwap,
}: MealRowProps) {
  const theme = useTheme();

  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        onLongPress={onLongPress}
        style={({ pressed }) => [styles.meal, pressed && styles.pressed]}>
        <Image source={photo} style={[styles.photo, { backgroundColor: theme.bgMint }]} />
        <View style={styles.text}>
          <ThemedText type="caption" themeColor="textAccent">
            {slot}
          </ThemedText>
          <ThemedText type="labelL" themeColor="textInk">
            {name}
          </ThemedText>
          <ThemedText type="bodyM" themeColor="textMuted">
            {meta}
          </ThemedText>
        </View>
      </Pressable>
      {onSwap ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Swap ${name}`}
          hitSlop={12}
          onPress={onSwap}
          style={({ pressed }) => pressed && styles.pressed}>
          <Icon name="swap" size={swapIconSize} color="textMuted" />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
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

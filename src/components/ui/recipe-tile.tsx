import { Image, type ImageProps } from 'expo-image';
import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

type RecipeTileProps = {
  name: string;
  meta: string;
  /** Shows a plain mint square when missing. */
  photo?: ImageProps['source'];
  onPress?: () => void;
};

/** Fills the width of its parent, so a grid can set the column size. */
export function RecipeTile({ name, meta, photo, onPress }: RecipeTileProps) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.tile, pressed && styles.pressed]}>
      <Image source={photo} style={[styles.photo, { backgroundColor: theme.bgMint }]} />
      <ThemedText type="labelM" themeColor="textInk">
        {name}
      </ThemedText>
      <ThemedText type="caption" themeColor="textMuted">
        {meta}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    gap: 4,
  },
  photo: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 20,
  },
  pressed: {
    opacity: 0.7,
  },
});

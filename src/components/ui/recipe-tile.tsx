import { Image, type ImageProps } from 'expo-image';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

type RecipeTileProps = {
  name: string;
  meta: string;
  /** Shows a plain mint square when missing. */
  photo?: ImageProps['source'];
  onPress?: () => void;
  /** A button on the photo, such as SaveButton. */
  action?: ReactNode;
};

/** Fills the width of its parent, so a grid can set the column size. */
export function RecipeTile({ name, meta, photo, onPress, action }: RecipeTileProps) {
  const theme = useTheme();

  return (
    <View>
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
      {action && <View style={styles.action}>{action}</View>}
    </View>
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
  action: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  pressed: {
    opacity: 0.7,
  },
});

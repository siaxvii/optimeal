import { Image, type ImageProps } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

type ListRowProps = {
  title: string;
  detail?: string;
  /** Label on the right, such as "Edit". */
  action?: string;
  photo?: ImageProps['source'];
  /** Padding inside the row, as in the denser lists in Figma. */
  padding?: { paddingVertical: number; paddingHorizontal: number };
  onPress?: () => void;
};

export function ListRow({ title, detail, action, photo, padding, onPress }: ListRowProps) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: theme.bgSurface, borderColor: theme.lineSubtle },
        padding,
        pressed && styles.pressed,
      ]}>
      {photo ? <Image source={photo} style={styles.photo} /> : null}
      <View style={styles.text}>
        <ThemedText type="labelL" themeColor="textInk">
          {title}
        </ThemedText>
        {detail ? (
          <ThemedText type="bodyM" themeColor="textMuted">
            {detail}
          </ThemedText>
        ) : null}
      </View>
      {action ? (
        <ThemedText type="labelM" themeColor="textAccent">
          {action}
        </ThemedText>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderWidth: 1,
    borderRadius: 8,
  },
  photo: {
    width: 44,
    height: 44,
    borderRadius: 12,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  pressed: {
    opacity: 0.7,
  },
});

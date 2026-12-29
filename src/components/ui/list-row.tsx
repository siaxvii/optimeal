import { Image, type ImageProps } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

import { Icon, type IconName } from './icon';

type ListRowProps = {
  title: string;
  detail?: string;
  /** Label on the right, such as "Edit". */
  action?: string;
  photo?: ImageProps['source'];
  /** Shown in a round, light green spot on the left. */
  icon?: IconName;
  /** Padding inside the row, as in the denser lists in Figma. */
  padding?: { paddingVertical: number; paddingHorizontal: number };
  onPress?: () => void;
};

export function ListRow({ title, detail, action, photo, icon, padding, onPress }: ListRowProps) {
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
      {icon && (
        <View style={[styles.icon, { backgroundColor: theme.bgMint }]}>
          <Icon name={icon} size={20} color="textHeading" />
        </View>
      )}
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
  icon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    flex: 1,
    gap: 2,
  },
  pressed: {
    opacity: 0.7,
  },
});

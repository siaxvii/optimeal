import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

import { Icon } from './icon';

type OptionRowProps = {
  title: string;
  detail?: string;
  selected?: boolean;
  /** Use radio when only one can be picked, and button when a tap moves on. */
  role?: 'checkbox' | 'radio' | 'button';
  onPress?: () => void;
};

export function OptionRow({
  title,
  detail,
  selected = false,
  role = 'checkbox',
  onPress,
}: OptionRowProps) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole={role}
      aria-checked={role === 'button' ? undefined : selected}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: selected ? theme.brandPrimary : theme.bgSurface,
          // The border stays when selected so the rows below do not move.
          borderColor: selected ? theme.brandPrimary : theme.lineSubtle,
        },
        pressed && styles.pressed,
      ]}>
      <View style={styles.text}>
        <ThemedText type="labelL" themeColor={selected ? 'textOnDark' : 'textInk'}>
          {title}
        </ThemedText>
        {detail ? (
          <ThemedText type="bodyM" themeColor={selected ? 'textOnDark' : 'textMuted'}>
            {detail}
          </ThemedText>
        ) : null}
      </View>
      <View
        style={[
          styles.indicator,
          selected
            ? { backgroundColor: theme.textOnDark }
            : { borderWidth: 1.5, borderColor: theme.lineStrong },
        ]}>
        {selected && <Icon name="check" size={16} color="brandPrimary" />}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderRadius: 8,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  indicator: {
    width: 24,
    height: 24,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});

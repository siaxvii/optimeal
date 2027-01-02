import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

type ChipProps = {
  label: string;
  selected?: boolean;
  /** Green text, for a chip that opens something instead of switching on and off. */
  accent?: boolean;
  /** Shows a cross, for a chip that goes away when it is tapped. Read aloud instead of the label. */
  removeLabel?: string;
  onPress?: () => void;
};

export function Chip({ label, selected = false, accent = false, removeLabel, onPress }: ChipProps) {
  const theme = useTheme();
  const color = selected ? 'textOnDark' : accent ? 'textAccent' : 'textInk';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={removeLabel}
      aria-selected={accent ? undefined : selected}
      hitSlop={4}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? theme.brandPine : theme.bgSurface,
          // The border stays when selected so the chip keeps its size.
          borderColor: selected ? theme.brandPine : theme.lineSubtle,
        },
        pressed && styles.pressed,
      ]}>
      <ThemedText type="labelM" themeColor={color} style={styles.label}>
        {label}
      </ThemedText>
      {removeLabel !== undefined && (
        <ThemedText type="labelM" themeColor={color}>
          ✕
        </ThemedText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    alignSelf: 'flex-start',
    maxWidth: '100%',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
    borderRadius: 100,
  },
  label: {
    flexShrink: 1,
  },
  pressed: {
    opacity: 0.7,
  },
});

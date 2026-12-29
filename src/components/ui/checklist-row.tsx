import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

import { Icon } from './icon';

export type ChecklistRowProps = {
  name: string;
  amount: string;
  checked?: boolean;
  onPress?: () => void;
};

/** Shared by IngredientRow and ShoppingRow. */
export function ChecklistRow({
  name,
  amount,
  checked = false,
  onPress,
  height,
  children,
}: ChecklistRowProps & { height: number; children?: ReactNode }) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="checkbox"
      aria-checked={checked}
      accessibilityLabel={[name, amount].filter(Boolean).join(', ')}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        { minHeight: height, borderBottomColor: theme.lineSoft },
        pressed && styles.pressed,
      ]}>
      <View
        style={[
          styles.checkbox,
          checked
            ? { backgroundColor: theme.brandPrimary }
            : { borderWidth: 1.5, borderColor: theme.textMuted },
        ]}>
        {checked && <Icon name="check" size={16} color="textOnDark" />}
      </View>
      {children}
      <ThemedText
        type="bodyL"
        themeColor={checked ? 'textMuted' : 'textInk'}
        style={styles.name}>
        {name}
      </ThemedText>
      <ThemedText type="labelM" themeColor="textMuted" style={styles.amount}>
        {amount}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderBottomWidth: 1,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // The name gets most of the room. A long amount goes on more lines instead.
  name: {
    flex: 1,
    minWidth: '35%',
  },
  amount: {
    flexShrink: 1,
    maxWidth: '42%',
    paddingVertical: 8,
    textAlign: 'right',
  },
  pressed: {
    opacity: 0.7,
  },
});

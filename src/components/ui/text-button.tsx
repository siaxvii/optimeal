import { Pressable, StyleSheet, type PressableProps } from 'react-native';

import { ThemedText } from '@/components/themed-text';

type TextButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  label: string;
};

export function TextButton({ label, ...rest }: TextButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      {...rest}
      style={({ pressed }) => [styles.button, (pressed || rest.disabled) && styles.dimmed]}>
      <ThemedText type="labelL" themeColor="textAccent">
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  dimmed: {
    opacity: 0.7,
  },
});

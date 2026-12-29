import { Pressable, StyleSheet, type PressableProps } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Brand, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type PrimaryButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  label: string;
  /** Use mint on dark brand backgrounds, such as the welcome screen. */
  variant?: 'primary' | 'mint';
};

export function PrimaryButton({ label, variant = 'primary', ...rest }: PrimaryButtonProps) {
  const theme = useTheme();
  const isMint = variant === 'mint';

  return (
    <Pressable
      accessibilityRole="button"
      {...rest}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: isMint ? Brand.mint : theme.brandPrimary },
        (pressed || rest.disabled) && styles.dimmed,
      ]}>
      <ThemedText type="labelL" style={{ color: isMint ? Brand.pine : theme.textOnDark }}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 54,
    paddingHorizontal: Spacing.three,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dimmed: {
    opacity: 0.7,
  },
});

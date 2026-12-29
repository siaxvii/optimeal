import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Typography } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { Icon } from './icon';

type TextFieldProps = Omit<TextInputProps, 'style'> & {
  label: string;
  help?: string;
  /** Shows the error state, with this message in place of the help text. */
  error?: string;
  searchIcon?: boolean;
};

export function TextField({ label, help, error, searchIcon = false, ...rest }: TextFieldProps) {
  const theme = useTheme();
  const message = error ?? help;

  return (
    <View style={styles.field}>
      <ThemedText type="labelM" themeColor="textInk">
        {label}
      </ThemedText>
      <View
        style={[
          styles.box,
          { backgroundColor: theme.bgSurface, borderColor: theme.lineStrong },
          error !== undefined && { borderWidth: 2, borderColor: theme.statusError },
        ]}>
        {searchIcon && <Icon name="search" size={20} color="textMuted" />}
        <TextInput
          accessibilityLabel={label}
          accessibilityHint={message}
          placeholderTextColor={theme.textMuted}
          {...rest}
          style={[styles.input, { color: theme.textInk }]}
        />
      </View>
      {message ? (
        <ThemedText
          type="caption"
          themeColor={error !== undefined ? 'statusError' : 'textMuted'}
          accessibilityLiveRegion={error !== undefined ? 'polite' : 'none'}>
          {message}
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: 6,
  },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderRadius: 8,
  },
  input: {
    ...Typography.bodyL,
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 0,
    // Inside the input, so tapping anywhere in the box focuses it.
    paddingVertical: 14,
  },
});

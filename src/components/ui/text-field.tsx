import type { ReactNode } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Typography } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { Icon } from './icon';

type TextFieldProps = Omit<TextInputProps, 'style'> & {
  label: string;
  /** Only reads the label aloud, for a search box with its own placeholder. */
  hideLabel?: boolean;
  help?: string;
  /** Shows the error state, with this message in place of the help text. */
  error?: string;
  searchIcon?: boolean;
  /** Green border and rounder corners, for a search that is the whole screen. */
  prominent?: boolean;
  /** Shown at the end of the box, such as a filter button. */
  trailing?: ReactNode;
};

export function TextField({
  label,
  hideLabel = false,
  help,
  error,
  searchIcon = false,
  prominent = false,
  trailing,
  ...rest
}: TextFieldProps) {
  const theme = useTheme();
  const message = error ?? help;

  return (
    <View style={styles.field}>
      {!hideLabel && (
        <ThemedText type="labelM" themeColor="textInk">
          {label}
        </ThemedText>
      )}
      <View
        style={[
          styles.box,
          { backgroundColor: theme.bgSurface, borderColor: theme.lineStrong },
          prominent && { borderColor: theme.brandPrimary, borderRadius: 12 },
          error !== undefined && { borderWidth: 2, borderColor: theme.statusError },
        ]}>
        {searchIcon && <Icon name="search" size={20} color="textMuted" />}
        <TextInput
          accessibilityLabel={label}
          accessibilityHint={message}
          placeholderTextColor={theme.textMuted}
          {...rest}
          style={[styles.input, rest.multiline && styles.multiline, { color: theme.textInk }]}
        />
        {trailing}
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
  multiline: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
});

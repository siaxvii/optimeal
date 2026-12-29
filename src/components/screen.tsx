import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedView } from '@/components/themed-view';
import type { ThemeColor } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTopInset } from '@/hooks/use-top-inset';

/** Keeps the phone layout on tablets and the web. */
export const column = { width: '100%', maxWidth: 480, alignSelf: 'center' } as const;

type ScreenProps = {
  children: ReactNode;
  background?: ThemeColor;
  /** Stays at the top while the content scrolls. */
  header?: ReactNode;
  /** Buttons that stay at the bottom. */
  footer?: ReactNode;
  footerStyle?: ViewStyle;
  contentStyle?: ViewStyle;
  /** Turn off when a photo or colored header goes behind the status bar. */
  topInset?: boolean;
  statusBar?: 'light' | 'dark';
  /** Turn off above the tab bar, which already leaves room at the bottom. */
  bottomInset?: boolean;
};

/** Shared layout: a scrolling column with an optional header and footer. */
export function Screen({
  children,
  background = 'bgCanvas',
  header,
  footer,
  footerStyle,
  contentStyle,
  topInset = true,
  statusBar,
  bottomInset = true,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const top = useTopInset();
  const colorScheme = useColorScheme();
  const bottom = bottomInset ? Math.max(insets.bottom, 12) : 0;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'android' ? 'padding' : undefined}
      style={styles.screen}>
      <ThemedView
        type={background}
        style={[styles.screen, topInset && { paddingTop: top }]}>
        <StatusBar style={statusBar ?? (colorScheme === 'dark' ? 'light' : 'dark')} />
        {header}
        <ScrollView
          style={styles.screen}
          contentContainerStyle={[
            styles.content,
            !footer && { paddingBottom: bottom + 12 },
            contentStyle,
          ]}
          // iOS scrolls the focused field above the keyboard. Android shrinks the screen instead.
          automaticallyAdjustKeyboardInsets
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
        {footer ? (
          <View style={footerStyle && { backgroundColor: footerStyle.backgroundColor }}>
            <View style={[styles.footer, footerStyle, { paddingBottom: Math.max(bottom, 8) }]}>
              {footer}
            </View>
          </View>
        ) : null}
      </ThemedView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    ...column,
    gap: 12,
    paddingHorizontal: 24,
    paddingBottom: 12,
  },
  footer: {
    ...column,
    gap: 4,
    paddingTop: 8,
    paddingHorizontal: 24,
  },
});

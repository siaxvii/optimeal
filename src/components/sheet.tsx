import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import Animated, { ReduceMotion, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { column } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

type SheetProps = {
  visible: boolean;
  title: string;
  /** For a sheet with its own header. The title still tells one view from the next. */
  hideTitle?: boolean;
  onClose: () => void;
  children: ReactNode;
  /** Buttons that stay at the bottom while the content scrolls. */
  footer?: ReactNode;
  /** Shows the handle at the top. */
  grabber?: boolean;
  gap?: number;
};

/** A panel that slides up from the bottom. Tapping outside closes it. */
export function Sheet({
  visible,
  title,
  hideTitle = false,
  onClose,
  children,
  footer,
  grabber = false,
  gap = 12,
}: SheetProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'web' ? undefined : 'padding'}
        style={[
          styles.backdrop,
          // The last two digits are 40% opacity.
          { backgroundColor: `${theme.brandPine}66`, paddingTop: insets.top + 24 },
        ]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          onPress={onClose}
          style={StyleSheet.absoluteFill}
        />
        <Animated.View
          entering={SlideInDown.duration(250).reduceMotion(ReduceMotion.System)}
          style={[
            styles.sheet,
            { backgroundColor: theme.bgCanvas, paddingBottom: Math.max(insets.bottom, 24) },
          ]}>
          {grabber && (
            <View style={[styles.grabber, { backgroundColor: theme.lineStrong }]} />
          )}
          <ScrollView
            // Starts at the top again when a sheet changes to something else.
            key={title}
            style={styles.scroll}
            contentContainerStyle={[
              styles.content,
              { gap, paddingTop: grabber ? 0 : 24, paddingBottom: footer ? gap : 0 },
            ]}
            keyboardShouldPersistTaps="handled">
            {!hideTitle && (
              <ThemedText type="titleM" themeColor="textHeading" accessibilityRole="header">
                {title}
              </ThemedText>
            )}
            {children}
          </ScrollView>
          {footer ? <View style={styles.footer}>{footer}</View> : null}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    ...column,
    flexShrink: 1,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  grabber: {
    width: 40,
    height: 5,
    marginVertical: 12,
    borderRadius: 3,
    alignSelf: 'center',
  },
  scroll: {
    flexGrow: 0,
    flexShrink: 1,
  },
  content: {
    paddingHorizontal: 24,
  },
  footer: {
    paddingHorizontal: 24,
  },
});

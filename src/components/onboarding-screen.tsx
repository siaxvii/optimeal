import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { OnboardingHeader } from '@/components/ui/onboarding-header';

type OnboardingScreenProps = {
  title: string;
  description?: string;
  /** Shows the back button and progress when set. */
  step?: number;
  children: ReactNode;
  /** Buttons that stay at the bottom while the content scrolls. */
  footer: ReactNode;
};

/** Shared layout for the onboarding screens. */
export function OnboardingScreen({
  title,
  description,
  step,
  children,
  footer,
}: OnboardingScreenProps) {
  const insets = useSafeAreaInsets();

  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'android' ? 'padding' : undefined}
      style={styles.screen}>
      <ThemedView type="bgCanvas" style={[styles.screen, { paddingTop: Math.max(insets.top, 16) }]}>
        <StatusBar style="auto" />
        {step !== undefined && (
          <View style={styles.header}>
            <OnboardingHeader step={step} onBack={handleBack} />
          </View>
        )}
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          // iOS scrolls the focused field above the keyboard. Android shrinks the screen instead.
          automaticallyAdjustKeyboardInsets
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled">
          <ThemedText type="displayL" themeColor="textHeading" accessibilityRole="header">
            {title}
          </ThemedText>
          {description ? (
            <ThemedText type="bodyL" themeColor="textMuted">
              {description}
            </ThemedText>
          ) : null}
          {children}
        </ScrollView>
        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 24) }]}>{footer}</View>
      </ThemedView>
    </KeyboardAvoidingView>
  );
}

// Keeps the phone layout on tablets and the web.
const column = { width: '100%', maxWidth: 480, alignSelf: 'center' } as const;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    ...column,
    paddingHorizontal: 24,
    paddingBottom: 12,
    // The back button's touch area reaches past the header.
    zIndex: 1,
  },
  scroll: {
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

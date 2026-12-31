import type { Href } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { BackButton } from '@/components/back-button';
import { column, Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';

type TitledScreenProps = {
  title: string;
  subtitle?: string;
  subtitleType?: 'bodyL' | 'bodyM';
  /** Shows a back button. This is where it goes when the screen was opened from a link. */
  back?: Href;
  gap?: number;
  /** For a screen with the tab bar under it. */
  aboveTabs?: boolean;
  footer?: ReactNode;
  children: ReactNode;
};

/** Shared layout for the settings and shopping screens: a title, some rows and a button. */
export function TitledScreen({
  title,
  subtitle,
  subtitleType = 'bodyL',
  back,
  gap = 12,
  aboveTabs = false,
  footer,
  children,
}: TitledScreenProps) {
  return (
    <Screen
      header={
        back ? (
          <View style={styles.header}>
            <BackButton fallback={back} />
          </View>
        ) : undefined
      }
      bottomInset={!aboveTabs}
      contentStyle={{ gap }}
      footer={footer}>
      <ThemedText type="displayL" themeColor="textHeading" accessibilityRole="header">
        {title}
      </ThemedText>
      {subtitle ? (
        <ThemedText type={subtitleType} themeColor="textMuted">
          {subtitle}
        </ThemedText>
      ) : null}
      {children}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    ...column,
    paddingHorizontal: 24,
  },
});

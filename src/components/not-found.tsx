import { router } from 'expo-router';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { PrimaryButton } from '@/components/ui/primary-button';

/** For links to something that was deleted, or was never on this device. */
export function NotFound({ what }: { what: string }) {
  return (
    <Screen
      footer={<PrimaryButton label="Go to recipes" onPress={() => router.dismissTo('/recipes')} />}>
      <ThemedText type="displayL" themeColor="textHeading" accessibilityRole="header">
        We can’t find that {what}
      </ThemedText>
      <ThemedText type="bodyL" themeColor="textMuted">
        It may have been deleted, or added on another device.
      </ThemedText>
    </Screen>
  );
}

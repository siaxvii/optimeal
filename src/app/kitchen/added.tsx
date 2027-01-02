import { Redirect, router } from 'expo-router';
import { StyleSheet } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { BigCheck } from '@/components/big-check';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { openPantry } from '@/lib/navigation';
import { describePlaces, receiptStore } from '@/lib/receipt';
import { plural } from '@/lib/week';

export default function ReceiptAddedScreen() {
  const { added, ticked } = receiptStore.useValue();

  if (added.length === 0) return <Redirect href="/shopping" />;

  return (
    <Screen
      contentStyle={styles.content}
      footer={
        <>
          <PrimaryButton
            label="Find recipes with these"
            onPress={() => {
              // So going back from the recipes ends up in the kitchen, not at the old receipt.
              openPantry();
              router.push('/kitchen/matches');
            }}
          />
          <TextButton label="See my pantry" onPress={openPantry} />
        </>
      }>
      <BigCheck variant="mint" />
      <Animated.View entering={FadeInDown.delay(220).duration(400)} style={styles.text}>
        <ThemedText
          type="displayL"
          themeColor="textHeading"
          accessibilityRole="header"
          style={styles.centered}>
          {plural(added.length, 'item')} added
        </ThemedText>
        <ThemedText type="bodyL" themeColor="textMuted" style={styles.centered}>
          {describePlaces(added)}
          {ticked > 0 ? ` We ticked ${ticked} off your shopping list too.` : ''}
        </ThemedText>
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
  },
  text: {
    gap: 8,
  },
  centered: {
    textAlign: 'center',
  },
});

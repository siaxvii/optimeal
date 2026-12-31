import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { EmptyMessage } from '@/components/empty-message';
import { column, Screen } from '@/components/screen';
import { Icon } from '@/components/ui/icon';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { useHousehold } from '@/hooks/use-household';
import { useOnboarding } from '@/hooks/use-onboarding';
import { useWeek } from '@/hooks/use-week';
import { copyLastWeek, findLastWeek, planner, saveMeals } from '@/lib/planner';
import { getMealKeys, plural } from '@/lib/week';

/** The week tab before anything is planned. */
export function EmptyWeek() {
  const { answers } = useOnboarding();
  const { key } = useWeek();
  const { shared } = useHousehold();
  const { weeks } = planner.useValue();
  const count = getMealKeys(answers.mealTypes).length;

  return (
    <Screen
      bottomInset={false}
      header={
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={shared ? 'Our week' : 'Household'}
            hitSlop={10}
            onPress={() => router.push(shared ? '/our-week' : '/household')}
            style={({ pressed }) => pressed && styles.pressed}>
            <Icon name="users" size={22} color="textHeading" />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Settings"
            hitSlop={10}
            onPress={() => router.push('/settings')}
            style={({ pressed }) => pressed && styles.pressed}>
            <Icon name="settings" size={22} color="textHeading" />
          </Pressable>
        </View>
      }
      footer={
        <>
          <PrimaryButton label="Plan my week" onPress={() => router.push('/onboarding/generating')} />
          {findLastWeek(weeks, key) ? (
            <TextButton label="Copy last week" onPress={() => copyLastWeek(key)} />
          ) : (
            <TextButton label="Add my own meals" onPress={() => saveMeals(key, {})} />
          )}
        </>
      }>
      <EmptyMessage
        photo={require('@/assets/images/welcome/salmon-bowl.png')}
        title="Your week is wide open"
        body={`Get ${plural(count, 'meal')} picked for you, or add your own one at a time.`}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    ...column,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 22,
    paddingHorizontal: 24,
  },
  pressed: {
    opacity: 0.7,
  },
});

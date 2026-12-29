import { router } from 'expo-router';

import { EmptyMessage } from '@/components/empty-message';
import { Screen } from '@/components/screen';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { useOnboarding } from '@/hooks/use-onboarding';
import { useWeek } from '@/hooks/use-week';
import { copyLastWeek, findLastWeek, planner, saveMeals } from '@/lib/planner';
import { getMealKeys, plural } from '@/lib/week';

/** The week tab before anything is planned. */
export function EmptyWeek() {
  const { answers } = useOnboarding();
  const { key } = useWeek();
  const { weeks } = planner.useValue();
  const count = getMealKeys(answers.mealTypes).length;

  return (
    <Screen
      bottomInset={false}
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

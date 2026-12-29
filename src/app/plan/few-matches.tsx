import { router } from 'expo-router';
import { useState } from 'react';

import { ThemedText } from '@/components/themed-text';
import { TitledScreen } from '@/components/titled-screen';
import { Banner } from '@/components/ui/banner';
import { OptionRow } from '@/components/ui/option-row';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { toggle, useOnboarding } from '@/hooks/use-onboarding';
import { useWeek } from '@/hooks/use-week';
import { openWeek } from '@/lib/navigation';
import { showNotice } from '@/lib/notice';
import { getPlanOptions, planWeek } from '@/lib/planner';
import { countMatches, getWeeknightLimit, longerTime, plural } from '@/lib/week';

export default function FewMatchesScreen() {
  const { answers } = useOnboarding();
  const { key } = useWeek();
  // Only for this week. The saved preferences stay as they are.
  const [loosened, setLoosened] = useState<string[]>([]);

  const options = getPlanOptions(key);
  const base = countMatches(answers, options);
  const changed = {
    ...answers,
    weeknightTime: loosened.includes('time') ? longerTime : answers.weeknightTime,
    cuisines: loosened.includes('cuisines') ? [] : answers.cuisines,
  };
  const { found, total } = countMatches(changed, options);
  const isFull = found === total;

  const choices = [
    {
      id: 'time',
      title: 'Allow 45 minute recipes',
      adds: base.addsWithTime,
      isUseful: getWeeknightLimit(answers.weeknightTime) < getWeeknightLimit(longerTime),
    },
    {
      id: 'cuisines',
      title: 'Allow any cuisine',
      adds: base.addsWithCuisines,
      isUseful: answers.cuisines.length > 0,
    },
  ].filter((choice) => choice.isUseful && choice.adds > 0);

  let subtitle = 'Your diet and allergies leave few recipes for now. Let some meals repeat, or add your own.';
  if (choices.length > 0) {
    subtitle = 'Your filters are pretty specific. Loosen one, or let a few meals repeat.';
  }
  if (found === 0 && choices.length === 0) {
    subtitle = 'We don’t have recipes that fit your diet and allergies yet. You can add your own.';
  }

  const finish = (repeats: boolean) => {
    planWeek(key, changed, { repeats });
    openWeek();
    if (!repeats && !isFull) showNotice('Tap Add to fill a meal yourself.');
  };

  return (
    <TitledScreen
      back="/week"
      title={`We found ${found} of ${total}`}
      subtitle={subtitle}
      footer={
        isFull ? (
          <PrimaryButton label={`Use these ${plural(total, 'meal')}`} onPress={() => finish(false)} />
        ) : (
          <>
            {found > 0 ? (
              <PrimaryButton label="Repeat meals to fill the week" onPress={() => finish(true)} />
            ) : (
              <PrimaryButton
                label="Change preferences"
                onPress={() => router.replace('/plan-preferences')}
              />
            )}
            <TextButton
              label={found > 0 ? `Keep ${found} and add my own` : 'Add my own meals'}
              onPress={() => finish(false)}
            />
          </>
        )
      }>
      {choices.length > 0 && (
        <ThemedText type="titleM" themeColor="textInk" accessibilityRole="header">
          Try changing one
        </ThemedText>
      )}
      {choices.map(({ id, title, adds }) => (
        <OptionRow
          key={id}
          title={title}
          detail={`Adds ${plural(adds, 'meal')}`}
          selected={loosened.includes(id)}
          onPress={() => setLoosened(toggle(loosened, id))}
        />
      ))}
      <Banner
        title="Allergies stay on"
        body="We never loosen allergy or diet rules to fill your week."
      />
    </TitledScreen>
  );
}

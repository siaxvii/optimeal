import { router } from 'expo-router';
import { useState } from 'react';

import { ChipGroup } from '@/components/chip-group';
import { RadioRows } from '@/components/radio-rows';
import { ThemedText } from '@/components/themed-text';
import { TitledScreen } from '@/components/titled-screen';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { ToggleRow } from '@/components/ui/toggle-row';
import { useHousehold } from '@/hooks/use-household';
import { toggle, useOnboarding } from '@/hooks/use-onboarding';
import { getMealNeeds } from '@/lib/household';
import { goBack } from '@/lib/navigation';
import { showNotice } from '@/lib/notice';
import { planner, prepVariety } from '@/lib/planner';
import { prepWeekdays } from '@/lib/prep';
import { getSafeRecipes } from '@/lib/recipe-filters';
import { plural } from '@/lib/week';

const maxDays = 2;
const short = (day: string) => day.slice(0, 3);

export default function MealPrepScreen() {
  const { answers } = useOnboarding();
  const { people, ownMeals } = useHousehold();
  const { prep: saved } = planner.useValue();
  const [days, setDays] = useState(saved?.days ?? ['Sunday']);
  const [repeats, setRepeats] = useState(saved?.repeats ?? 'little');
  const [reheats, setReheats] = useState(saved?.reheats ?? true);

  // Never promises more variety than there are recipes for this person.
  const available = getSafeRecipes(
    getMealNeeds(answers, { people, ownMeals }, 'Dinner')
  ).length;
  const describe = (count: number) =>
    `About ${plural(Math.min(count, available), 'different meal')}`;

  const handleDay = (label: string) => {
    const day = prepWeekdays.find((name) => short(name) === label) as string;
    // A third day takes the place of the one picked first.
    setDays(toggle(days, day).slice(-maxDays));
  };

  const handleSave = () => {
    planner.set({ prep: { days: prepWeekdays.filter((day) => days.includes(day)), repeats, reheats } });
    router.push('/onboarding/generating?next=prep');
  };

  const handleStop = () => {
    planner.set({ prep: null });
    goBack('/plan-preferences');
    showNotice('Meal prep is off. Your week stays as it is.');
  };

  return (
    <TitledScreen
      gap={10}
      title="Meal prep"
      subtitle="Cook once or twice, eat well all week."
      subtitleType="bodyM"
      footer={
        <>
          <PrimaryButton label="Build prep plan" disabled={days.length === 0} onPress={handleSave} />
          {saved && <TextButton label="Stop meal prep" onPress={handleStop} />}
        </>
      }>
      <ChipGroup
        title="Prep days"
        titleColor="textHeading"
        options={prepWeekdays.map(short)}
        selected={days.map(short)}
        onPress={handleDay}
      />
      <ThemedText type="titleM" themeColor="textHeading" accessibilityRole="header">
        Repeats
      </ThemedText>
      <RadioRows
        gap={10}
        options={[
          { value: 'little', title: 'A little', detail: describe(prepVariety.little) },
          { value: 'lot', title: 'A lot', detail: describe(prepVariety.lot) },
        ]}
        value={repeats}
        onChange={setRepeats}
      />
      <ToggleRow
        title="Freezer friendly"
        detail="Prefer meals that reheat well"
        on={reheats}
        onChange={setReheats}
      />
    </TitledScreen>
  );
}

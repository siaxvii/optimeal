import { useState } from 'react';

import { TitledScreen } from '@/components/titled-screen';
import { Banner } from '@/components/ui/banner';
import { PrimaryButton } from '@/components/ui/primary-button';
import { ToggleRow } from '@/components/ui/toggle-row';
import { toggle, useOnboarding } from '@/hooks/use-onboarding';
import { useWeek } from '@/hooks/use-week';
import { joinNames } from '@/lib/allergens';
import { household } from '@/lib/household';
import { goBack } from '@/lib/navigation';
import { finishAnswers } from '@/lib/onboarding-answers';
import { saveMeals } from '@/lib/planner';
import { getMealKeys, mealSlots, mealTypes, planMeals, plural } from '@/lib/week';

const rows = [
  { type: 'Breakfast', title: 'Breakfast', detail: '7 a week' },
  { type: 'Lunch', title: 'Lunch', detail: '7 a week' },
  { type: 'Dinner', title: 'Dinner', detail: '7 a week' },
  { type: 'Snack', title: 'Snacks', detail: '1 a day' },
  { type: 'Dessert', title: 'Desserts', detail: '2 a week' },
] as const;

/** Such as "23 meals: 21 main meals and 2 desserts." */
function describe(picked: string[]) {
  const keys = getMealKeys(picked);
  const count = (types: readonly string[]) =>
    getMealKeys(types.filter((type) => picked.includes(type))).length;
  const parts = [
    { count: count(mealSlots), name: 'main meal' },
    { count: count(['Snack']), name: 'snack' },
    { count: count(['Dessert']), name: 'dessert' },
  ].filter((part) => part.count > 0);
  if (parts.length === 0) return 'Pick at least one.';
  return `${plural(keys.length, 'meal')}: ${joinNames(parts.map((part) => plural(part.count, part.name)))}.`;
}

export default function MealTypesScreen() {
  const { answers, update } = useOnboarding();
  const { key, planned } = useWeek();
  const [picked, setPicked] = useState(answers.mealTypes);

  const handleSave = () => {
    const mealTypesInOrder = mealTypes.filter((type) => picked.includes(type));
    if (planned) {
      // Changes only what was turned on or off. The other meals stay.
      const keys = getMealKeys(mealTypesInOrder);
      const before = getMealKeys(answers.mealTypes);
      const keep = Object.fromEntries(
        Object.entries(planned.meals).filter(([mealKey]) => keys.includes(mealKey))
      );
      const filled = planMeals({ ...answers, mealTypes: mealTypesInOrder }, {
        keep,
        repeats: true,
        home: household.get(),
      });
      // A meal that was skipped before stays empty.
      const wasSkipped = (mealKey: string) => before.includes(mealKey) && !planned.meals[mealKey];
      saveMeals(
        key,
        Object.fromEntries(Object.entries(filled).filter(([mealKey]) => !wasSkipped(mealKey)))
      );
    }
    update({ mealTypes: mealTypesInOrder });
    void finishAnswers();
    goBack('/plan-preferences');
  };

  return (
    <TitledScreen
      gap={10}
      title="What should we plan?"
      subtitle="Only the meals you actually want help with."
      subtitleType="bodyM"
      footer={<PrimaryButton label="Save" disabled={picked.length === 0} onPress={handleSave} />}>
      {rows.map(({ type, title, detail }) => (
        <ToggleRow
          key={type}
          title={title}
          detail={detail}
          on={picked.includes(type)}
          onChange={() => setPicked(toggle(picked, type))}
        />
      ))}
      <Banner title="Your week" body={describe(picked)} />
    </TitledScreen>
  );
}

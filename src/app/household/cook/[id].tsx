import { router, useLocalSearchParams } from 'expo-router';

import { NotFound } from '@/components/not-found';
import { TitledScreen } from '@/components/titled-screen';
import { Banner } from '@/components/ui/banner';
import { ListRow } from '@/components/ui/list-row';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { useHousehold } from '@/hooks/use-household';
import { useRecipe } from '@/hooks/use-recipe';
import { adaptForEveryone, describeMisfit, toEveryoneId } from '@/lib/everyone';
import { openWeek } from '@/lib/navigation';
import { showNotice } from '@/lib/notice';
import { blocksViewer, setMeal } from '@/lib/planner';
import type { Recipe } from '@/lib/recipe';
import { recipeSearch } from '@/lib/recipe-filters';
import { parseMealKey } from '@/lib/week';

const courseNames: Record<Recipe['course'], string> = {
  Breakfast: 'breakfast',
  Main: 'dinner',
  Side: 'side',
  Dessert: 'dessert',
};

/** Shows how a recipe changes so everyone in the household can eat it. */
export default function CookForEveryoneScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const recipe = useRecipe(id);
  const { eaters } = useHousehold();
  const { choosing } = recipeSearch.useValue();

  if (!recipe) return <NotFound what="recipe" />;

  const adapted = adaptForEveryone(recipe, eaters);
  const swaps = adapted?.swaps ?? [];
  const meal = choosing
    ? parseMealKey(choosing.key).type.toLowerCase()
    : courseNames[recipe.course];

  const handleUse = () => {
    const everyoneId = toEveryoneId(id);
    if (!choosing) {
      router.replace(`/recipe/${everyoneId}`);
      return;
    }
    if (blocksViewer(choosing.key)) return;
    setMeal(choosing.week, choosing.key, everyoneId);
    recipeSearch.set({ choosing: null });
    openWeek();
    showNotice(`${recipe.name} is on for ${choosing.label}.`);
  };
  const handleOther = () => router.dismissTo('/recipes');

  if (!adapted || swaps.length === 0) {
    return (
      <TitledScreen
        back="/recipes"
        gap={10}
        title={adapted ? 'No changes needed' : 'Let’s pick another meal'}
        subtitle={
          adapted
            ? `${recipe.name} already fits everyone.`
            : `We can’t change ${recipe.name} so it fits everyone.`
        }
        subtitleType="bodyM"
        footer={<PrimaryButton label="Pick another meal" onPress={handleOther} />}>
        {!adapted && <Banner title="Why not" body={describeMisfit(recipe, eaters)} />}
      </TitledScreen>
    );
  }

  const audience =
    eaters.length === 1 ? 'made for you' : eaters.length === 2 ? 'both of you' : 'all of you';
  return (
    <TitledScreen
      back="/recipes"
      gap={10}
      title={`One ${meal}, ${audience}`}
      subtitle={`${recipe.name}, changed to fit ${eaters.length === 1 ? 'you' : 'your household'}.`}
      subtitleType="bodyM"
      footer={
        <>
          <PrimaryButton label="Use this version" onPress={handleUse} />
          <TextButton label="Pick another meal" onPress={handleOther} />
        </>
      }>
      {swaps.map(({ from, to, reason }) => (
        <ListRow key={from} title={`${from} becomes ${to.toLowerCase()}`} detail={reason} />
      ))}
      <Banner
        title="Needs a check"
        body="If any swap can’t be verified, we suggest a different meal."
      />
    </TitledScreen>
  );
}

import { router } from 'expo-router';
import { useState } from 'react';

import { ChipGroup } from '@/components/chip-group';
import { Sheet } from '@/components/sheet';
import { ThemedText } from '@/components/themed-text';
import { MealRow } from '@/components/ui/meal-row';
import { PrimaryButton } from '@/components/ui/primary-button';
import { useHousehold } from '@/hooks/use-household';
import { useOnboarding } from '@/hooks/use-onboarding';
import { useFindRecipe } from '@/hooks/use-recipe';
import { getNutritionView, useWeek } from '@/hooks/use-week';
import { cookbook } from '@/lib/cookbook';
import { kitchen, matchRecipe } from '@/lib/kitchen';
import { showNotice } from '@/lib/notice';
import { setMeal } from '@/lib/planner';
import { getTimeText, isWellKnown, type Recipe } from '@/lib/recipe';
import { getSafeRecipes, recipeSearch } from '@/lib/recipe-filters';
import { canPlan, fitsMeal, getDayNeeds, isDisliked, parseMealKey } from '@/lib/week';

const wishes = ['Faster', 'Higher protein', 'Uses what I have'] as const;
type Wish = (typeof wishes)[number];
const maxOptions = 3;

type MealSwapSheetProps = {
  /** Which meal to change, such as "2/Dinner". */
  mealKey: string;
  onClose: () => void;
};

/** Three other recipes for a planned meal, or for a meal without one. */
export function MealSwapSheet({ mealKey, onClose }: MealSwapSheetProps) {
  const { answers } = useOnboarding();
  const { key: week, days, plan, holiday } = useWeek();
  const { people, ownMeals } = useHousehold();
  const { own } = cookbook.useValue();
  const { have } = kitchen.useValue();
  const findRecipe = useFindRecipe();
  const [wish, setWish] = useState<Wish>();

  const { day, type } = parseMealKey(mealKey);
  const current = plan[day][type];
  const label = `${days[day].weekday} ${type.toLowerCase()}`;
  const { showNumbers } = getNutritionView(answers);
  const needs = getDayNeeds(answers, { people, ownMeals }, holiday, days[day].key, type);
  const isForAll = people.length > 0 && !ownMeals.includes(type);
  const fit = isForAll ? 'everyone’s diet and allergies' : 'your diet and allergies';

  const planned = plan.flatMap((meals) => Object.values(meals));
  const getProtein = (recipe: Recipe) => recipe.nutrition?.protein ?? 0;
  const getMissing = (recipe: Recipe) => {
    const { missing, needed } = matchRecipe(recipe, have);
    return needed > 0 ? missing.length / needed : 1;
  };

  // Nobody checked the diet of someone's own recipes, so those are only offered without one.
  const ownRecipes =
    needs.diets.length === 0
      ? own.filter((draft) => !draft.isDraft).flatMap(({ id }) => findRecipe(id) ?? [])
      : [];
  const fitting = [...getSafeRecipes(needs).filter((recipe) => fitsMeal(recipe, type)), ...ownRecipes].filter(
    (recipe) =>
      canPlan(recipe, needs) &&
      !isDisliked(recipe, answers.avoid) &&
      !Object.values(plan[day]).some((meal) => meal.id === recipe.id)
  );

  const rules: Record<Wish, { fits: (recipe: Recipe) => boolean; score: (recipe: Recipe) => number }> = {
    Faster: {
      fits: ({ minutes }) => minutes > 0 && minutes < (current?.minutes || 21),
      score: ({ minutes }) => minutes,
    },
    'Higher protein': {
      fits: (recipe) => getProtein(recipe) > (current ? getProtein(current) : 29),
      score: (recipe) => -getProtein(recipe),
    },
    'Uses what I have': { fits: (recipe) => getMissing(recipe) < 1, score: getMissing },
  };
  // Without a wish, the recipes that are not in the week yet come first.
  const score = wish
    ? rules[wish].score
    : (recipe: Recipe) => planned.filter((meal) => meal.id === recipe.id).length;
  const options = fitting
    .filter((recipe) => !wish || rules[wish].fits(recipe))
    .sort(
      (a, b) =>
        // What is in the kitchen matters more than how common the recipe is.
        (wish === 'Uses what I have' ? 0 : Number(isWellKnown(b)) - Number(isWellKnown(a))) ||
        score(a) - score(b)
    )
    .slice(0, maxOptions);

  const handlePick = (recipe: Recipe) => {
    setMeal(week, mealKey, recipe.id);
    onClose();
    showNotice(`${recipe.name} is on for ${label}.`);
  };

  const handleBrowse = () => {
    recipeSearch.set({ choosing: { week, key: mealKey, label } });
    onClose();
    router.navigate('/recipes');
  };

  return (
    <Sheet
      visible
      grabber
      title={current ? `Swap ${label}` : `Add ${label}`}
      onClose={onClose}
      footer={<PrimaryButton label="Browse all recipes" onPress={handleBrowse} />}>
      <ThemedText type="bodyM" themeColor="textMuted">
        {options.length > 0
          ? `All of these fit ${fit}.`
          : wish
            ? `Nothing that fits ${fit} matches this.`
            : `We have nothing else that fits ${fit} yet.`}
      </ThemedText>
      {options.map((recipe) => (
        <MealRow
          key={recipe.id}
          slot={getTimeText(recipe) || 'Any time'}
          name={recipe.name}
          meta={
            showNumbers && recipe.nutrition
              ? `${recipe.nutrition.kcal} calories, ${recipe.nutrition.protein} g protein`
              : `Serves ${recipe.serves}`
          }
          photo={recipe.photo}
          onPress={() => handlePick(recipe)}
          onSwap={() => handlePick(recipe)}
        />
      ))}
      <ChipGroup
        options={wishes}
        selected={wish ?? ''}
        onPress={(option) => setWish(option === wish ? undefined : (option as Wish))}
      />
    </Sheet>
  );
}

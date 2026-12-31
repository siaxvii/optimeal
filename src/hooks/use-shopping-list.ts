import { useOnboarding } from '@/hooks/use-onboarding';
import { useHousehold } from '@/hooks/use-household';
import { useFindRecipe } from '@/hooks/use-recipe';
import { useWeek } from '@/hooks/use-week';
import { kitchen } from '@/lib/kitchen';
import { buildShoppingList, buildTrip, useShopping } from '@/lib/shopping';
import { getDailyPeople, getPeople, getPlanned } from '@/lib/week';

/** Everything to buy this week. Pass servings to see what another number would change. */
export function useShoppingList(servings?: number) {
  const { answers } = useOnboarding();
  const { plan, key, days, holiday } = useWeek();
  const { people: others, ownMeals } = useHousehold();
  const shopping = useShopping(key);
  const { have } = kitchen.useValue();
  const findRecipe = useFindRecipe();

  // A recipe can be deleted after it was added.
  const extras = Object.entries(shopping.added).flatMap(([id, ingredientIds]) => {
    const recipe = findRecipe(id);
    return recipe ? [{ recipe, ingredientIds }] : [];
  });
  const people = servings ?? shopping.servings ?? getPeople(answers, others.length);
  const dates = days.map((day) => day.key);
  const list = buildShoppingList({
    week: plan,
    dailyPeople: getDailyPeople(people, holiday, dates),
    ownMeals: people > 1 ? ownMeals : [],
    extras,
    people,
    typed: shopping.typed,
    buy: shopping.cupboard?.buy ?? [],
  });
  const trip = buildTrip(list, { have, skipsHave: shopping.skipsHave });
  const isLeft = ({ id }: { id: string }) => !shopping.basket.includes(id);

  return {
    key,
    ...shopping,
    ...list,
    items: list.sections.flatMap((section) => section.items),
    extras,
    people,
    mealCount: plan.flatMap(getPlanned).length + extras.length,
    trip: { ...trip, left: trip.sections.flatMap((section) => section.items).filter(isLeft) },
  };
}

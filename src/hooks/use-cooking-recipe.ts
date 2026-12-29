import { useLocalSearchParams } from 'expo-router';

import { useRecipe } from '@/hooks/use-recipe';
import { applySwap, cooking } from '@/lib/cooking';

/** The recipe being cooked, with any swapped ingredient worked in. */
export function useCookingRecipe() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const recipe = useRecipe(id);
  const { swaps } = cooking.useValue();
  return recipe && applySwap(recipe, swaps[id]);
}

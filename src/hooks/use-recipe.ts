import { useHousehold } from '@/hooks/use-household';
import { cookbook, findSampleRecipe, toRecipe, type DraftRecipe } from '@/lib/cookbook';
import { adaptForEveryone, fromEveryoneId } from '@/lib/everyone';
import { getPhotoUri } from '@/lib/photos';
import type { Recipe } from '@/lib/recipe';

/** Looks up recipes by id, including the ones that were added on this device. */
export function useFindRecipe() {
  const { own } = cookbook.useValue();
  const { eaters, extras } = useHousehold();

  const findUsual = (id: string): Recipe | undefined => {
    const draft = own.find((recipe) => recipe.id === id);
    if (draft) return toRecipe(draft, getPhotoUri);
    // Added by someone else in the household.
    const shared = extras[`recipe/${id}`] as DraftRecipe | undefined;
    return shared ? toRecipe(shared, getPhotoUri) : findSampleRecipe(id);
  };

  return (id: string): Recipe | undefined => {
    const usualId = fromEveryoneId(id);
    if (usualId === undefined) return findUsual(id);
    const usual = findUsual(usualId);
    // Worked out again every time, so it is right after someone's needs change. When it can't be
    // done anymore, the usual recipe comes back, and the week swaps it for one that fits.
    const adapted = usual && adaptForEveryone(usual, eaters)?.recipe;
    return adapted ? { ...adapted, id } : usual;
  };
}

export const useRecipe = (id: string) => useFindRecipe()(id);

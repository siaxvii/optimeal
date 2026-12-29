import { cookbook, findSampleRecipe, toRecipe } from '@/lib/cookbook';
import { getPhotoUri } from '@/lib/photos';
import type { Recipe } from '@/lib/recipe';

/** Looks up recipes by id, including the ones that were added on this device. */
export function useFindRecipe() {
  const { own } = cookbook.useValue();

  return (id: string): Recipe | undefined => {
    const draft = own.find((recipe) => recipe.id === id);
    return draft ? toRecipe(draft, getPhotoUri) : findSampleRecipe(id);
  };
}

export const useRecipe = (id: string) => useFindRecipe()(id);

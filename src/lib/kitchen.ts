import { getFood, type FoodId } from '@/constants/foods';

import type { Recipe } from './recipe';
import { createStore } from './store';

/** What the person has at home. */
export const kitchen = createStore<{ have: FoodId[] }>({ have: [] }, 'kitchen');

const isPantry = (food?: FoodId) => food !== undefined && getFood(food).section === 'Pantry';

/** Compares a recipe with the kitchen. Seasonings and oils are not counted. */
export function matchRecipe(recipe: Recipe, have: FoodId[]) {
  const needed = recipe.ingredients.filter((item) => item.food && !isPantry(item.food));
  const missing = needed.filter((item) => !have.includes(item.food as FoodId));
  return { recipe, needed: needed.length, missing };
}

/** Best match first. Recipes that use nothing from the kitchen are left out. */
export function findMatches(recipes: Recipe[], have: FoodId[]) {
  const share = (match: ReturnType<typeof matchRecipe>) => match.missing.length / match.needed;
  return recipes
    .map((recipe) => matchRecipe(recipe, have))
    .filter((match) => match.missing.length < match.needed)
    .sort((a, b) => share(a) - share(b));
}

/** The ids to tick on the recipe: everything that is not missing. */
export function getTickedFromKitchen(recipe: Recipe, have: FoodId[]) {
  const missing = matchRecipe(recipe, have).missing.map((item) => item.id);
  return [...recipe.ingredients, ...recipe.seasonings]
    .map((item) => item.id)
    .filter((id) => !missing.includes(id));
}

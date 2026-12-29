import { getFood, type FoodId } from '@/constants/foods';

import { getShoppable, type Recipe, type RecipeIngredient } from './recipe';
import { createStore } from './store';

/** What the person has at home. The cupboard is for seasonings and oils, ticked last time. */
export const kitchen = createStore<{ have: FoodId[]; cupboard: string[] }>(
  { have: [], cupboard: [] },
  'kitchen'
);

const getSection = ({ food, aisle }: RecipeIngredient) => (food ? getFood(food).section : aisle);

/** Compares a recipe with the kitchen. Seasonings and oils are not counted. */
export function matchRecipe(recipe: Recipe, have: FoodId[]) {
  const needed = getShoppable(recipe).filter((item) => {
    const section = getSection(item);
    return section !== undefined && section !== 'Pantry';
  });
  const missing = needed.filter((item) => !item.food || !have.includes(item.food));
  return { recipe, needed: needed.length, missing };
}

const maxMatches = 20;

/** Best match first. Recipes that use nothing from the kitchen are left out. */
export function findMatches(recipes: Recipe[], have: FoodId[]) {
  const share = (match: ReturnType<typeof matchRecipe>) => match.missing.length / match.needed;
  return recipes
    .map((recipe) => matchRecipe(recipe, have))
    .filter((match) => match.missing.length < match.needed)
    .sort((a, b) => share(a) - share(b))
    .slice(0, maxMatches);
}

/** The ids to tick on the recipe: everything that is not missing. */
export function getTickedFromKitchen(recipe: Recipe, have: FoodId[]) {
  const missing = matchRecipe(recipe, have).missing.map((item) => item.id);
  return [...recipe.ingredients, ...recipe.seasonings]
    .map((item) => item.id)
    .filter((id) => !missing.includes(id));
}

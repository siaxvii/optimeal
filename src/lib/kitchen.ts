import { foodIds, getFood, type Food } from '@/constants/foods';
import { recipes } from '@/constants/recipes';

import { getItemKey, getShoppable, type Recipe, type RecipeIngredient } from './recipe';
import type { PantryDetails } from './pantry';
import { createStore } from './store';

type Kitchen = {
  /** The ids of everything at home. The same ids as on the shopping list. */
  have: string[];
  /** Seasonings and oils, ticked last time. */
  cupboard: string[];
  /** What we know about the things at home. Missing for what was only ticked. */
  details: Record<string, PantryDetails>;
  /** The day of the last change. */
  updated: string;
};

/** What the person has at home. */
export const kitchen = createStore<Kitchen>(
  { have: [], cupboard: [], details: {}, updated: '' },
  'kitchen'
);

const getSection = ({ food, aisle }: RecipeIngredient) => (food ? getFood(food).section : aisle);

/** Compares a recipe with the kitchen. Seasonings and oils are not counted. */
export function matchRecipe(recipe: Recipe, have: string[]) {
  const needed = getShoppable(recipe).filter((item) => {
    const section = getSection(item);
    return section !== undefined && section !== 'Pantry';
  });
  const missing = needed.filter((item) => !have.includes(getItemKey(item)));
  return { recipe, needed: needed.length, missing };
}

const maxMatches = 20;

/** Best match first. Recipes that use nothing from the kitchen are left out. */
export function findMatches(recipes: Recipe[], have: string[]) {
  const share = (match: ReturnType<typeof matchRecipe>) => match.missing.length / match.needed;
  return recipes
    .map((recipe) => matchRecipe(recipe, have))
    .filter((match) => match.missing.length < match.needed)
    .sort((a, b) => share(a) - share(b))
    .slice(0, maxMatches);
}

/** The ids to tick on the recipe: everything that is not missing. */
export function getTickedFromKitchen(recipe: Recipe, have: string[]) {
  const missing = matchRecipe(recipe, have).missing.map((item) => item.id);
  return [...recipe.ingredients, ...recipe.seasonings]
    .map((item) => item.id)
    .filter((id) => !missing.includes(id));
}

export type FridgeItem = Pick<Food, 'name' | 'photo' | 'section'> & { id: string };

let fridgeItems: Map<string, FridgeItem> | undefined;

/** Everything our recipes use, except seasonings and oils. The most used ones are first. */
export function getFridgeItems() {
  if (fridgeItems) return fridgeItems;
  const items = new Map<string, FridgeItem & { uses: number }>();
  for (const id of foodIds) {
    const { name, photo, section } = getFood(id);
    if (section !== 'Pantry') items.set(id, { id, name, photo, section, uses: 0 });
  }
  for (const item of recipes.flatMap(getShoppable)) {
    const section = getSection(item);
    if (section === undefined || section === 'Pantry') continue;
    const id = getItemKey(item);
    const known = items.get(id);
    if (known) known.uses += 1;
    else items.set(id, { id, name: item.name, photo: item.photo, section, uses: 1 });
  }
  fridgeItems = new Map([...items].sort(([, a], [, b]) => b.uses - a.uses));
  return fridgeItems;
}

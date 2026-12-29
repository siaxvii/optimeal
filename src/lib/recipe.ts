import type { ImageProps } from 'expo-image';

import type { FoodId } from '@/constants/foods';

export type AmountRow = { name: string; amount: string };

/** Something to cook with instead. It can change how the first step goes. */
export type Swap = AmountRow & {
  /** Shown under the name, such as "10 min". */
  detail: string;
  contains: string[];
  step: Pick<RecipeStep, 'title' | 'detail' | 'duration' | 'timer' | 'ingredients'>;
};

export type RecipeIngredient = AmountRow & {
  id: string;
  /** Missing for ingredients that someone typed in. */
  food?: FoodId;
  /** How much to buy, in the unit the food is sold in. */
  buy?: number;
  swaps?: Swap[];
};

export type RecipeStep = {
  title: string;
  detail: string;
  /** Shown in the list of steps, such as "15 min, mostly hands-off". */
  duration?: string;
  ingredients: AmountRow[];
  timer?: { minutes: number; name: string; note?: string };
  tip?: { title: string; body: string };
  photo?: ImageProps['source'];
  photoHeight?: number;
};

export type Recipe = {
  id: string;
  name: string;
  photo?: ImageProps['source'];
  cuisine?: string;
  diets: string[];
  /** Allergens and intolerances, named as in the allergy questions. */
  contains: string[];
  minutes: number;
  handsOnMinutes?: number;
  serves: number;
  nutrition?: { kcal: number; protein: number; carbs: number; fat: number };
  ingredients: RecipeIngredient[];
  seasonings: RecipeIngredient[];
  tools: string[];
  steps: RecipeStep[];
  source?: { url: string; site: string; author?: string };
  /** Added by the person using the app. */
  isOwn?: boolean;
};

export const isWater = (name: string) => /^((hot|cold|warm|boiling) )?water$/i.test(name.trim());

/** Everything that has to be bought. Water comes from the tap. */
export const getShoppable = (recipe: Recipe) =>
  [...recipe.ingredients, ...recipe.seasonings].filter((item) => !isWater(item.name));

/** Such as "Mediterranean, gluten free. 30 min, serves 2." */
export function describeRecipe(recipe: Recipe) {
  const diet = ['Vegan', 'Vegetarian', 'Gluten free'].find((item) => recipe.diets.includes(item));
  const kind = [recipe.cuisine, diet].filter(Boolean).join(', ').toLowerCase();
  const time = [recipe.minutes > 0 && `${recipe.minutes} min`, `serves ${recipe.serves}`]
    .filter(Boolean)
    .join(', ');
  const sentences = [kind, time].filter(Boolean);
  return sentences.map((text) => `${text[0].toUpperCase()}${text.slice(1)}.`).join(' ');
}

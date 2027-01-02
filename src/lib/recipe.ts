import type { ImageProps } from 'expo-image';

import type { Food, FoodId } from '@/constants/foods';
import { formatMinutes } from './recipe-text';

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
  /** Where to find it in the store, for ingredients without a food. */
  aisle?: Food['section'];
  photo?: ImageProps['source'];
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
  /** When to eat it. Sides and sauces are not planned as a meal. */
  course: 'Breakfast' | 'Main' | 'Side' | 'Dessert';
  /** Also works as a snack or dessert. */
  extras?: ('Snack' | 'Dessert')[];
  /** An everyday recipe that most people know. Only set for recipes from the library. */
  isFamiliar?: boolean;
  /** Still good the next day from the fridge or freezer. */
  reheats?: boolean;
  /** 0 when nobody knows. */
  minutes: number;
  /** The time and servings are worked out by the app, because the source has none. */
  isEstimated?: boolean;
  handsOnMinutes?: number;
  serves: number;
  nutrition?: { kcal: number; protein: number; carbs: number; fat: number };
  ingredients: RecipeIngredient[];
  seasonings: RecipeIngredient[];
  tools: string[];
  steps: RecipeStep[];
  source?: {
    url: string;
    site: string;
    author?: string;
    /** The database it came through. */
    library?: string;
  };
  /** Added by the person using the app. */
  isOwn?: boolean;
};

/** Recipes to suggest first. The others are there for people who go looking for them. */
export const isWellKnown = ({ isFamiliar, source }: Recipe) =>
  isFamiliar === true || !source?.library;

export const isWater = (name: string) => /^((hot|cold|warm|boiling) )?water$/i.test(name.trim());

/** Everything that has to be bought. Water comes from the tap. */
export const getShoppable = (recipe: Recipe) =>
  [...recipe.ingredients, ...recipe.seasonings].filter((item) => !isWater(item.name));

/** Such as "30 min", or "About 1 hr 10 min". Empty when nobody knows. */
export const getTimeText = ({ minutes, isEstimated }: Recipe) =>
  minutes > 0 ? `${isEstimated ? 'About ' : ''}${formatMinutes(minutes)}` : '';

/** Such as "Mediterranean, gluten free. 30 min, serves 2." */
export function describeRecipe(recipe: Recipe) {
  const diet = ['Vegan', 'Vegetarian', 'Gluten free'].find((item) => recipe.diets.includes(item));
  const kind = [recipe.cuisine, diet].filter(Boolean).join(', ').toLowerCase();
  const serves = `serves ${recipe.isEstimated ? 'about ' : ''}${recipe.serves}`;
  const time = [getTimeText(recipe), serves]
    .filter(Boolean)
    .join(', ');
  const sentences = [kind, time].filter(Boolean);
  return sentences.map((text) => `${text[0].toUpperCase()}${text.slice(1)}.`).join(' ');
}

/** The same ingredient in two recipes has the same key, so it is one row on the list. */
export const getItemKey = ({ food, name }: RecipeIngredient) => food ?? `item/${toSingular(name)}`;

export const toSingular = (name: string) =>
  name
    .toLowerCase()
    .replace(/^garlic cloves?$/, 'garlic')
    .replace(/(tomato|potato|mango)es$/, '$1')
    .replace(/leaves$/, 'leaf')
    .replace(/([^aeious])ies$/, '$1y')
    .replace(/([^su])s$/, '$1');

import { recipes } from '@/constants/recipes';

import { findAllergens } from './allergens';
import { fitsDiet, isHighProtein } from './diets';
import type { OnboardingAnswers } from './onboarding-answers';
import { getShoppable, isWellKnown, type Recipe } from './recipe';
import { isFromSources } from './sources';
import { createStore } from './store';

type Needs = Pick<OnboardingAnswers, 'diets' | 'neverInclude'>;

/** The allergens and intolerances in a recipe that this person avoids. */
export function getConflicts(recipe: Recipe, neverInclude: string[]) {
  const names = getShoppable(recipe).map((item) => item.name);
  const found = new Set(findAllergens(names, neverInclude).map((match) => match.allergen));
  return neverInclude.filter((item) => recipe.contains.includes(item) || found.has(item));
}

export function fitsNeeds(recipe: Recipe, needs: Needs) {
  return (
    needs.diets.every((diet) => fitsDiet(recipe, diet)) &&
    getConflicts(recipe, needs.neverInclude).length === 0
  );
}

const maxCached = 6;
const safeRecipes = new Map<string, Recipe[]>();

/** The recipes of the app that fit. Kept for the last few people and guests, because it is slow. */
export function getSafeRecipes(needs: Needs) {
  const key = JSON.stringify([needs.diets, needs.neverInclude]);
  const cached = safeRecipes.get(key);
  if (cached) return cached;
  const safe = recipes.filter((recipe) => fitsNeeds(recipe, needs));
  if (safeRecipes.size >= maxCached) safeRecipes.clear();
  safeRecipes.set(key, safe);
  return safe;
}

/** Cuisines that people mean when they pick "Mediterranean". */
const mediterranean = [
  'Greek', 'Italian', 'Spanish', 'Turkish', 'Syrian', 'Moroccan', 'Tunisian', 'Algerian', 'Egyptian',
  'Croatian', 'Portuguese', 'Lebanese',
];
export const matchesCuisine = ({ cuisine }: Recipe, picked: string[]) =>
  picked.length === 0 ||
  (cuisine !== undefined &&
    (picked.includes(cuisine) ||
      (picked.includes('Mediterranean') && mediterranean.includes(cuisine))));

export type RecipeFilters = {
  diets: string[];
  cuisines: string[];
  minProtein: number;
  /** 0 means any. */
  maxMinutes: number;
};

export const noFilters: RecipeFilters = { diets: [], cuisines: [], minProtein: 0, maxMinutes: 0 };

const hasDiet = (diet: string) => (recipe: Recipe) => fitsDiet(recipe, diet);

const tabs = {
  All: () => true,
  'High protein': isHighProtein,
  Quick: (recipe: Recipe) => recipe.minutes > 0 && recipe.minutes <= 25,
  Vegetarian: hasDiet('Vegetarian'),
  Breakfast: (recipe: Recipe) => recipe.course === 'Breakfast',
  'Low carb': hasDiet('Low carb'),
  Keto: hasDiet('Keto'),
  'Soups and stews': (recipe: Recipe) =>
    /soup|stew|curry|broth|chill?i\b|tagine|goulash|chowder|ramen|\bpho\b|laksa|casserole/i.test(
      recipe.name
    ),
  Vegan: hasDiet('Vegan'),
  Seafood: (recipe: Recipe) =>
    getShoppable(recipe).some(({ name }) =>
      /\b(prawns?|shrimps?|mussels|clams|oysters|squid|lobster|salmon|tuna|cod|haddock|hake|trout|mackerel|herring|sardines|snapper|fish fillet|white fish|sea bass|monkfish)\b/i.test(name)
    ),
  'Gluten free': hasDiet('Gluten free'),
  'Dairy free': hasDiet('Dairy free'),
  Sides: (recipe: Recipe) => recipe.course === 'Side',
  Desserts: (recipe: Recipe) =>
    recipe.course === 'Dessert' || recipe.extras?.includes('Dessert') === true,
};
export type RecipeTab = keyof typeof tabs;
export const recipeTabs = Object.keys(tabs) as RecipeTab[];

/** The recipes that fit, with the person's own. Those have no diet labels, so only allergies count. */
export const getSourcedRecipes = (needs: Needs, own: Recipe[]) => [
  ...own.filter((recipe) => getConflicts(recipe, needs.neverInclude).length === 0),
  ...getSafeRecipes(needs),
];

/** The recipes that fit, from these sources. Your own are only there when asking for a source. */
export const getRecipePool = (needs: Needs, own: Recipe[], sources: string[]) =>
  sources.length === 0
    ? getSafeRecipes(needs)
    : getSourcedRecipes(needs, own).filter((recipe) => isFromSources(recipe, sources));

/** Leaves out the tabs that would be empty, such as Breakfast when none fits the diet. */
export const getRecipeTabs = (pool: Recipe[]) =>
  recipeTabs.filter((tab) => tab === 'All' || pool.some(tabs[tab]));

type RecipeSearch = {
  query: string;
  tab: RecipeTab;
  filters: RecipeFilters;
  /** The ids of the websites, creators and libraries to show. Empty means all of them. */
  sources: string[];
  /** The planned meal to pick a recipe for, such as "Wednesday dinner". */
  choosing: { week: string; key: string; label: string } | null;
};

/** Kept while the app is open, so the search is still there when coming back from a recipe. */
export const recipeSearch = createStore<RecipeSearch>({
  query: '',
  tab: 'All',
  filters: noFilters,
  sources: [],
  choosing: null,
});

function matchesQuery(recipe: Recipe, query: string) {
  const text = [recipe.name, recipe.cuisine, ...getShoppable(recipe).map((item) => item.name)]
    .join(' ')
    .toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => text.includes(word));
}

export function filterRecipes(
  pool: Recipe[],
  { query, tab, filters }: { query: string; tab: RecipeTab; filters: RecipeFilters }
) {
  const found = pool.filter(
    (recipe) =>
      tabs[tab](recipe) &&
      matchesQuery(recipe, query.trim()) &&
      filters.diets.every((diet) => fitsDiet(recipe, diet)) &&
      matchesCuisine(recipe, filters.cuisines) &&
      (recipe.nutrition?.protein ?? 0) >= filters.minProtein &&
      (filters.maxMinutes === 0 || (recipe.minutes > 0 && recipe.minutes <= filters.maxMinutes))
  );
  if (tab === 'All') return found;
  if (tab === 'High protein') {
    return found.sort(
      (a, b) =>
        Number(isWellKnown(b)) - Number(isWellKnown(a)) ||
        (b.nutrition?.protein ?? 0) - (a.nutrition?.protein ?? 0)
    );
  }
  // Only "All" opens with our own recipes. Here they are spread out between the others.
  const own = found.filter((recipe) => !recipe.source?.library);
  const others = found.filter((recipe) => recipe.source?.library);
  own.forEach((recipe, index) => others.splice(3 + index * 5, 0, recipe));
  return others;
}

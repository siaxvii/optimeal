import { findAllergens } from './allergens';
import type { OnboardingAnswers } from './onboarding-answers';
import { getShoppable, type Recipe } from './recipe';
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
    needs.diets.every((diet) => recipe.diets.includes(diet)) &&
    getConflicts(recipe, needs.neverInclude).length === 0
  );
}

export type RecipeFilters = {
  diets: string[];
  cuisines: string[];
  minProtein: number;
  /** 0 means any. */
  maxMinutes: number;
};

export const noFilters: RecipeFilters = { diets: [], cuisines: [], minProtein: 0, maxMinutes: 0 };

export const recipeTabs = ['All', 'High protein', 'Vegetarian', 'Quick'] as const;
export type RecipeTab = (typeof recipeTabs)[number];

/** Kept while the app is open, so the search is still there when coming back from a recipe. */
export const recipeSearch = createStore<{ query: string; tab: RecipeTab; filters: RecipeFilters }>({
  query: '',
  tab: 'All',
  filters: noFilters,
});

const matchesTab = (recipe: Recipe, tab: RecipeTab) => {
  if (tab === 'High protein') return (recipe.nutrition?.protein ?? 0) >= 35;
  if (tab === 'Vegetarian') return recipe.diets.includes('Vegetarian');
  if (tab === 'Quick') return recipe.minutes <= 15;
  return true;
};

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
  recipes: Recipe[],
  needs: Needs,
  { query, tab, filters }: { query: string; tab: RecipeTab; filters: RecipeFilters }
) {
  return recipes.filter(
    (recipe) =>
      fitsNeeds(recipe, needs) &&
      matchesTab(recipe, tab) &&
      matchesQuery(recipe, query.trim()) &&
      filters.diets.every((diet) => recipe.diets.includes(diet)) &&
      (filters.cuisines.length === 0 || filters.cuisines.includes(recipe.cuisine ?? '')) &&
      (recipe.nutrition?.protein ?? 0) >= filters.minProtein &&
      (filters.maxMinutes === 0 || recipe.minutes <= filters.maxMinutes)
  );
}

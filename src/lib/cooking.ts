import { createStore } from './store';
import { getConflicts } from './recipe-filters';
import type { OnboardingAnswers } from './onboarding-answers';
import type { Recipe, RecipeStep, Swap } from './recipe';

export type Timer = {
  name: string;
  /** Set while it runs. */
  endsAt?: number;
  /** Time left when paused, in milliseconds. */
  left: number;
  /** How long it takes from the start, with the minutes that were added. */
  total: number;
};

type Cooking = {
  /** Ingredients the person has, by recipe. Shared by the recipe and "Before you start". */
  ticked: Record<string, string[]>;
  /** The swap picked for an ingredient, by recipe. */
  swaps: Record<string, Swap | undefined>;
  /** By recipe and step, so a timer keeps running on the next step. */
  timers: Record<string, Timer>;
};

/** Only kept while the app is open. */
export const cooking = createStore<Cooking>({ ticked: {}, swaps: {}, timers: {} });

export function toggleTicked(recipeId: string, id: string) {
  const { ticked } = cooking.get();
  const list = ticked[recipeId] ?? [];
  const next = list.includes(id) ? list.filter((other) => other !== id) : [...list, id];
  cooking.set({ ticked: { ...ticked, [recipeId]: next } });
}

export const setTicked = (recipeId: string, ids: string[]) =>
  cooking.set({ ticked: { ...cooking.get().ticked, [recipeId]: ids } });

export const setSwap = (recipeId: string, swap: Swap | undefined) =>
  cooking.set({ swaps: { ...cooking.get().swaps, [recipeId]: swap } });

const setTimer = (key: string, timer: Timer) =>
  cooking.set({ timers: { ...cooking.get().timers, [key]: timer } });

export const getTimerKey = (recipeId: string, step: number) => `${recipeId}/${step}`;

export function startTimer(key: string, { minutes, name }: NonNullable<RecipeStep['timer']>) {
  const left = minutes * 60_000;
  setTimer(key, { name, left, total: left, endsAt: Date.now() + left });
}

export function pauseTimer(key: string) {
  const timer = cooking.get().timers[key];
  if (timer?.endsAt) {
    setTimer(key, { ...timer, endsAt: undefined, left: getTimeLeft(timer, Date.now()) });
  }
}

export function resumeTimer(key: string) {
  const timer = cooking.get().timers[key];
  if (timer) setTimer(key, { ...timer, endsAt: Date.now() + timer.left });
}

/** For food that needs a bit longer. A timer that was done starts again. */
export function addMinute(key: string) {
  const timer = cooking.get().timers[key];
  if (!timer) return;
  const left = getTimeLeft(timer, Date.now()) + 60_000;
  const isPaused = timer.endsAt === undefined;
  setTimer(key, {
    ...timer,
    left,
    total: timer.total + 60_000,
    endsAt: isPaused ? undefined : Date.now() + left,
  });
}

/** Clears the timers and swaps of a recipe when cooking ends. */
export function clearCooking(recipeId: string) {
  const { timers, swaps } = cooking.get();
  cooking.set({
    timers: Object.fromEntries(
      Object.entries(timers).filter(([key]) => !key.startsWith(`${recipeId}/`))
    ),
    swaps: { ...swaps, [recipeId]: undefined },
  });
}

export const getTimeLeft = (timer: Timer, now: number) =>
  timer.endsAt === undefined ? timer.left : Math.max(timer.endsAt - now, 0);

/** Such as "9:12" or "1:09:12". */
export function formatTime(milliseconds: number) {
  const seconds = Math.ceil(milliseconds / 1000);
  const pad = (value: number) => String(value).padStart(2, '0');
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}:${pad(seconds % 60)}`;
  return `${Math.floor(minutes / 60)}:${pad(minutes % 60)}:${pad(seconds % 60)}`;
}

/** The swaps that are safe for this person. */
export function getSafeSwaps(recipe: Recipe, needs: OnboardingAnswers) {
  const ingredient = recipe.ingredients.find((item) => item.swaps);
  const swaps = (ingredient?.swaps ?? []).filter((swap) => {
    const asRecipe: Recipe = { ...recipe, contains: swap.contains, seasonings: [], ingredients: [{ id: '', ...swap }] };
    const isGlutenFree = !swap.contains.includes('Gluten');
    return (
      getConflicts(asRecipe, needs.neverInclude).length === 0 &&
      (isGlutenFree || !needs.diets.includes('Gluten free'))
    );
  });
  return ingredient && swaps.length > 0 ? { ingredient, swaps } : undefined;
}

/** The recipe with the swap worked into its ingredients and steps. */
export function applySwap(recipe: Recipe, swap: Swap | undefined): Recipe {
  const swapped = recipe.ingredients.find((item) => item.swaps);
  if (!swap || !swapped) return recipe;
  const rename = (text: string) =>
    text.replaceAll(swapped.name.toLowerCase(), swap.name.toLowerCase());
  const usesWater = swap.step.ingredients.find((row) => row.name === 'Water');

  return {
    ...recipe,
    ingredients: recipe.ingredients.flatMap((item) => {
      if (item === swapped) return { ...item, name: swap.name, amount: swap.amount };
      if (item.id === 'water') return usesWater ? { ...item, amount: usesWater.amount } : [];
      return item;
    }),
    steps: recipe.steps.map((step, index) =>
      index === 0
        ? { ...step, ...swap.step, photo: undefined }
        : { ...step, detail: rename(step.detail) }
    ),
  };
}

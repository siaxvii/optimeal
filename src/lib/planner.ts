import type { Holiday } from './holiday';
import { household, isShared, isViewer } from './household';
import { showNotice } from './notice';
import type { OnboardingAnswers } from './onboarding-answers';
import { createStore } from './store';
import { parseMealKey, planMeals, type Meals, type PlanOptions } from './week';

export type PlannedWeek = {
  meals: Meals;
  /** The keys of meals that stay when the week is planned again. */
  locked: string[];
};

export type Prep = {
  /** Weekdays to cook on, such as "Sunday". */
  days: string[];
  repeats: 'little' | 'lot';
  reheats: boolean;
};

type Planner = {
  /** By the date of the Monday. */
  weeks: Record<string, PlannedWeek>;
  prep: Prep | null;
  holiday: Holiday | null;
};

// TODO: Save this to the account too. For now it is only on this device.
export const planner = createStore<Planner>({ weeks: {}, prep: null, holiday: null }, 'planner');

const keptWeeks = 4;
const emptyWeek: PlannedWeek = { meals: {}, locked: [] };
const getWeek = (week: string) => planner.get().weeks[week] ?? emptyWeek;

/** People who can only view the plan still pick the meals that everyone picks for themselves. */
function keepShared(before: PlannedWeek, after: PlannedWeek): PlannedWeek {
  const isFixed = (key: string) => isShared(household.get(), parseMealKey(key).type);
  const pick = (meals: Meals, fixed: boolean) =>
    Object.fromEntries(Object.entries(meals).filter(([key]) => isFixed(key) === fixed));
  return {
    meals: { ...pick(after.meals, false), ...pick(before.meals, true) },
    locked: [
      ...after.locked.filter((key) => !isFixed(key)),
      ...before.locked.filter(isFixed),
    ],
  };
}

/** True when this meal is only for looking at. Says so, too. */
export function blocksViewer(key: string) {
  const isBlocked = isViewer() && isShared(household.get(), parseMealKey(key).type);
  if (isBlocked) showNotice('You can view this plan, but not change it.');
  return isBlocked;
}

function saveWeek(week: string, changed: PlannedWeek) {
  const planned = isViewer() ? keepShared(getWeek(week), changed) : changed;
  const weeks = Object.entries({ ...planner.get().weeks, [week]: planned });
  // Old weeks are only needed to copy the last one.
  const recent = weeks.sort(([a], [b]) => (a < b ? 1 : -1)).slice(0, keptWeeks);
  planner.set({ weeks: Object.fromEntries(recent) });
}

/** Saves a new plan. Locks stay on the meals that are still there. */
export function saveMeals(week: string, meals: Meals) {
  const { locked } = getWeek(week);
  saveWeek(week, { meals, locked: locked.filter((key) => meals[key]) });
}

export function setMeal(week: string, key: string, recipeId: string) {
  const { meals, locked } = getWeek(week);
  saveWeek(week, { meals: { ...meals, [key]: recipeId }, locked });
}

export function skipMeal(week: string, key: string) {
  const { meals } = getWeek(week);
  saveMeals(week, Object.fromEntries(Object.entries(meals).filter(([other]) => other !== key)));
}

export function toggleLock(week: string, key: string) {
  const { meals, locked } = getWeek(week);
  const next = locked.includes(key) ? locked.filter((other) => other !== key) : [...locked, key];
  saveWeek(week, { meals, locked: next });
}

export const unlockAll = (week: string) => saveWeek(week, { ...getWeek(week), locked: [] });

export function getLockedMeals(week: string): Meals {
  const { meals, locked } = getWeek(week);
  return Object.fromEntries(locked.flatMap((key) => (meals[key] ? [[key, meals[key]]] : [])));
}

/** Copies the most recent week before this one. */
export function copyLastWeek(week: string) {
  const last = findLastWeek(planner.get().weeks, week);
  if (last) saveWeek(week, { meals: last.meals, locked: [] });
}

export function findLastWeek(weeks: Planner['weeks'], week: string) {
  const [last] = Object.keys(weeks)
    .filter((key) => key < week && Object.keys(weeks[key].meals).length > 0)
    .sort()
    .reverse();
  return last === undefined ? undefined : weeks[last];
}

/** How many different meals to plan when cooking ahead. */
export const prepVariety: Record<Prep['repeats'], number> = { little: 8, lot: 5 };

/** Keeps the locked meals, tries something new for the rest, and follows the meal prep. */
export function getPlanOptions(week: string): PlanOptions {
  const { prep } = planner.get();
  return {
    keep: getLockedMeals(week),
    previous: getWeek(week).meals,
    variety: prep ? prepVariety[prep.repeats] : undefined,
    reheats: prep?.reheats,
    home: household.get(),
  };
}

export const planWeek = (week: string, answers: OnboardingAnswers, options?: PlanOptions) =>
  saveMeals(week, planMeals(answers, { ...getPlanOptions(week), ...options }));

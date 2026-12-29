import { recipes } from '@/constants/recipes';

import { joinNames } from './allergens';
import { isWater, type AmountRow, type Recipe } from './recipe';
import { findMinutes, findSeasoning, formatMinutes, type ImportedRecipe, parseIngredient, toStepTitle } from './recipe-text';
import { createStore } from './store';

export type DraftStep = {
  id: string;
  title: string;
  detail: string;
  /** Undefined means no timer. */
  timer?: number;
  photo?: string;
  /** The ids of the ingredients in this step. */
  uses: string[];
  doneWhen: string;
};

/** A recipe as it is typed in. Numbers stay text until it is saved. */
export type DraftRecipe = {
  id: string;
  isDraft: boolean;
  name: string;
  servings: string;
  minutes: string;
  photo?: string;
  mealTypes: string[];
  ingredients: (AmountRow & { id: string })[];
  seasonings: AmountRow[];
  steps: DraftStep[];
  source?: Recipe['source'];
};

type Cookbook = {
  /** The ids of bookmarked recipes. */
  saved: string[];
  /** Recipes and drafts that were added on this device, newest first. */
  own: DraftRecipe[];
  /** The recipe that is being typed in now, before it is saved. */
  editing: DraftRecipe | null;
  /** "Would you cook this again?" */
  ratings: Record<string, string>;
  notes: Record<string, string>;
};

// TODO: Save this to the account too. For now it is only on this device.
export const cookbook = createStore<Cookbook>(
  { saved: [], own: [], editing: null, ratings: {}, notes: {} },
  'cookbook'
);

export const createId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export const emptyDraft = (): DraftRecipe => ({
  id: createId(),
  isDraft: true,
  name: '',
  servings: '4',
  minutes: '',
  mealTypes: [],
  ingredients: [],
  seasonings: [],
  steps: [],
});

export const createStep = (text = ''): DraftStep => ({
  id: createId(),
  title: text && toStepTitle(text),
  detail: text,
  timer: findMinutes(text),
  uses: [],
  doneWhen: '',
});

export function startEditing(draft: DraftRecipe) {
  cookbook.set({ editing: draft });
}

export function updateEditing(changes: Partial<DraftRecipe>) {
  const { editing } = cookbook.get();
  if (editing) cookbook.set({ editing: { ...editing, ...changes } });
}

/** Adds one line, such as "2 carrots". Salt and spices go with the seasonings. */
export function addIngredientLine(draft: DraftRecipe, line: string): DraftRecipe {
  const row = parseIngredient(line);
  if (!row.name) return draft;
  const seasoning = findSeasoning(row.name);
  if (seasoning) {
    const others = draft.seasonings.filter((item) => item.name !== seasoning);
    return { ...draft, seasonings: [...others, { name: seasoning, amount: row.amount }] };
  }
  return { ...draft, ingredients: [...draft.ingredients, { id: createId(), ...row }] };
}

const words = (text: string) => text.toLowerCase().match(/[a-z]{3,}/g) ?? [];

const toStem = (word: string) => word.replace(/(tomato|potato)es$/, '$1').replace(/s$/, '');

/** Finds the ingredients that a step talks about. */
export function findUses<T extends AmountRow & { id: string }>(step: string, ingredients: T[]) {
  const stems = new Set(words(step).map(toStem));
  const rows = ingredients.map((item) => {
    // The last word before a comma is usually the food: "Yellow onion, diced".
    const name = words(item.name.split(',')[0]).map(toStem);
    const main = name.at(-1);
    return {
      item,
      main,
      isNamed: main !== undefined && stems.has(main),
      // "Red pepper" is certain when the step says "red" too.
      isCertain: name.length === 1 || name.slice(0, -1).some((word) => stems.has(word)),
    };
  });
  return rows
    .filter(({ main, isNamed, isCertain }) => {
      if (!isNamed || isCertain) return isNamed;
      // "The sauce" is mostly what is in the pan, not a bottle. "Pepper" is the one called just that.
      return main !== 'sauce' && !rows.some((row) => row.main === main && row.isCertain);
    })
    .map(({ item }) => item.id);
}

export function toDraft(imported: ImportedRecipe, source?: Recipe['source']): DraftRecipe {
  let draft: DraftRecipe = {
    ...emptyDraft(),
    name: imported.name,
    servings: imported.servings,
    minutes: imported.minutes,
    source,
  };
  for (const line of imported.ingredients) draft = addIngredientLine(draft, line);
  const { ingredients } = draft;
  return {
    ...draft,
    steps: imported.steps.map((text) => ({
      ...createStep(text),
      uses: findUses(text, ingredients),
    })),
  };
}

/** Puts the recipe that is being edited in the cookbook. */
export function saveEditing(isDraft: boolean) {
  const { editing, own } = cookbook.get();
  if (!editing) return;
  const recipe = { ...editing, name: editing.name.trim(), isDraft };
  cookbook.set({ own: [recipe, ...own.filter(({ id }) => id !== recipe.id)], editing: null });
}

export function deleteOwnRecipe(id: string) {
  const { own, saved } = cookbook.get();
  cookbook.set({
    own: own.filter((recipe) => recipe.id !== id),
    saved: saved.filter((other) => other !== id),
  });
}

export function toggleSaved(id: string) {
  const { saved } = cookbook.get();
  cookbook.set({
    saved: saved.includes(id) ? saved.filter((other) => other !== id) : [id, ...saved],
  });
}

export const parseServings = (text: string) => {
  const value = Number(text.trim());
  return Number.isInteger(value) && value >= 1 && value <= 100 ? value : undefined;
};

export const parseMinutes = (text: string) => {
  const value = Number.parseInt(text, 10);
  return value > 0 ? value : undefined;
};

export function getFieldErrors(draft: DraftRecipe) {
  return {
    name: draft.name.trim() ? undefined : 'Name your recipe to save it',
    servings: parseServings(draft.servings) ? undefined : 'Enter 1 or more servings',
  };
}

/** Such as "Steps still needed". Undefined when nothing is missing. */
export function getMissing(draft: DraftRecipe) {
  const missing = [
    !draft.name.trim() && 'name',
    draft.ingredients.length === 0 && 'ingredients',
    draft.steps.length === 0 && 'steps',
  ].filter((item) => item !== false);
  if (missing.length === 0) return undefined;
  const text = joinNames(missing);
  return `${text[0].toUpperCase()}${text.slice(1)} still needed`;
}

export function toRecipe(draft: DraftRecipe, getPhoto: (photo: string) => string): Recipe {
  const names = new Map(draft.ingredients.map((item) => [item.id, item]));
  return {
    id: draft.id,
    name: draft.name || 'Untitled recipe',
    photo: draft.photo && getPhoto(draft.photo),
    diets: [],
    contains: [],
    course: 'Main',
    minutes: parseMinutes(draft.minutes) ?? 0,
    serves: parseServings(draft.servings) ?? 1,
    ingredients: draft.ingredients,
    seasonings: draft.seasonings.map((item) => ({ ...item, id: `seasoning-${item.name}` })),
    tools: [],
    steps: draft.steps.map((step) => ({
      title: step.title || 'Untitled step',
      detail: step.detail,
      duration: step.timer ? formatMinutes(step.timer) : undefined,
      timer: step.timer ? { minutes: step.timer, name: step.title || 'Timer' } : undefined,
      ingredients: step.uses.flatMap((id) => names.get(id) ?? []),
      tip: step.doneWhen ? { title: 'How to tell it’s done', body: step.doneWhen } : undefined,
      photo: step.photo && getPhoto(step.photo),
      photoHeight: 180,
    })),
    source: draft.source,
    isOwn: true,
  };
}

/** Such as "6 ingredients, 3 seasonings, water". */
export function countIngredients({ ingredients, seasonings }: DraftRecipe) {
  const food = ingredients.filter((item) => !isWater(item.name)).length;
  const parts = [
    `${food} ${food === 1 ? 'ingredient' : 'ingredients'}`,
    seasonings.length > 0 &&
      `${seasonings.length} ${seasonings.length === 1 ? 'seasoning' : 'seasonings'}`,
    food < ingredients.length && 'water',
  ];
  return parts.filter(Boolean).join(', ');
}

export const findSampleRecipe = (id: string) => recipes.find((recipe) => recipe.id === id);

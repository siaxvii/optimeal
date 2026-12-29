import { findFoodPhoto, getFood, shoppingSections, type Food, type FoodId } from '@/constants/foods';

import { getShoppable, type Recipe, type RecipeIngredient } from './recipe';
import { scaleAmount, sumAmounts, sumSpoons } from './recipe-text';
import { createStore } from './store';
import type { DayPlan } from './week';

type ShoppingState = {
  /** The Monday this list is for. A new week starts with an empty basket. */
  week: string;
  basket: string[];
  /** Ingredients added from a recipe, on top of the planned meals: recipe id to ingredient ids. */
  added: Record<string, string[]>;
  /** Items that were typed in. */
  typed: { id: string; name: string; amount: string }[];
  /** How many people to buy for, when it is not the usual number. */
  servings?: number;
  /** The seasonings and oils that were checked in the cupboard, and the ones that ran out. */
  cupboard?: { have: string[]; buy: string[] };
  /** Leaves out what is already at home when going shopping. */
  skipsHave: boolean;
};

const emptyList: ShoppingState = { week: '', basket: [], added: {}, typed: [], skipsHave: true };
const store = createStore<ShoppingState>(emptyList, 'shopping');

const forWeek = (state: ShoppingState, week: string) =>
  state.week === week ? state : { ...emptyList, week };

export const useShopping = (week: string) => forWeek(store.useValue(), week);

export function updateShopping(
  week: string,
  getChanges: (state: ShoppingState) => Partial<ShoppingState>
) {
  const state = forWeek(store.get(), week);
  // Every field is set, so nothing from the week before is left.
  store.set({ servings: undefined, cupboard: undefined, ...state, ...getChanges(state) });
}

export const toggleInBasket = (week: string, id: string) =>
  updateShopping(week, ({ basket }) => ({
    basket: basket.includes(id) ? basket.filter((other) => other !== id) : [...basket, id],
  }));

export const addToList = (week: string, recipeId: string, ingredientIds: string[]) =>
  updateShopping(week, ({ added }) => ({ added: { ...added, [recipeId]: ingredientIds } }));

export const removeFromList = (week: string, recipeId: string) =>
  updateShopping(week, ({ added }) => ({
    added: Object.fromEntries(Object.entries(added).filter(([id]) => id !== recipeId)),
  }));

export type ShoppingItem = {
  id: string;
  name: string;
  amount: string;
  /** Missing for items that someone typed in. */
  food?: FoodId;
  photo?: ReturnType<typeof findFoodPhoto>;
};
export type ShoppingSection = { title: string; items: ShoppingItem[] };

function formatBuy(food: FoodId, total: number) {
  const { unit, step } = getFood(food);
  // The small margin stops 0.1 + 0.2 from being rounded up to the next step.
  const amount = Math.ceil(total / step - 1e-6) * step;
  return unit[0] ? `${amount} ${amount > 1 ? unit[1] : unit[0]}` : '';
}

type ShoppingNeeds = {
  week: DayPlan[];
  /** How many people eat on each day of the week. */
  dailyPeople: number[];
  /** Added from other recipes, for the usual number of people. */
  extras: { recipe: Recipe; ingredientIds: string[] }[];
  people: number;
  typed: ShoppingState['typed'];
  /** Seasonings and oils that ran out. */
  buy: string[];
};

type Section = Food['section'];
type Total = {
  name: string;
  section: Section;
  food?: FoodId;
  photo?: ShoppingItem['photo'];
  /** In the unit the food is sold in. */
  sold: number;
  /** Written amounts, such as "200 g", with how many times each is needed. */
  amounts: string[];
  factors: number[];
};

/** The same ingredient in two recipes has the same key, so it is one row on the list. */
const getItemKey = ({ food, name }: RecipeIngredient) => food ?? `item/${toSingular(name)}`;

const toSingular = (name: string) =>
  name
    .toLowerCase()
    .replace(/^garlic cloves?$/, 'garlic')
    .replace(/(tomato|potato|mango)es$/, '$1')
    .replace(/leaves$/, 'leaf')
    .replace(/([^aeious])ies$/, '$1y')
    .replace(/([^su])s$/, '$1');

function toTotal({ food, name, aisle, photo }: RecipeIngredient, section?: Section): Total {
  const known = food && getFood(food);
  return {
    name: known?.shopName ?? name,
    section: known?.section ?? aisle ?? section ?? 'Grains and cans',
    food,
    photo: known?.photo ?? photo ?? findFoodPhoto(name),
    sold: 0,
    amounts: [],
    factors: [],
  };
}

function formatAmount({ food, section, sold, amounts, factors }: Total) {
  if (section === 'Pantry') return sumSpoons(amounts, factors) || sumAmounts(amounts, factors);
  const bought = food && sold > 0 ? formatBuy(food, sold) : '';
  // Added up together, so "2 whole" and "1 whole" are "3 whole".
  if (/^\d+ (whole|cans?|g|oz|lb)$/.test(bought)) {
    return sumAmounts([bought, ...amounts], [1, ...factors]);
  }
  return [bought, sumAmounts(amounts, factors)].filter(Boolean).join(' + ');
}

/** Adds up everything for the planned meals, plus what was added by hand. */
export function buildShoppingList(needs: ShoppingNeeds) {
  const { week, dailyPeople, extras, people, typed, buy } = needs;
  const totals = new Map<string, Total>();
  /** Seasonings and oils that the plan needs. Most people have them already. */
  const pantryTotals = new Map<string, Total>();
  const typedIn: ShoppingItem[] = [];

  const add = (map: Map<string, Total>, item: RecipeIngredient, factor: number) => {
    const total = map.get(getItemKey(item)) ?? toTotal(item);
    if (item.buy !== undefined && total.section !== 'Pantry') total.sold += item.buy * factor;
    else {
      total.amounts.push(item.amount);
      total.factors.push(factor);
    }
    map.set(getItemKey(item), total);
  };
  const addTyped = (id: string, item: RecipeIngredient, factor: number) =>
    typedIn.push({
      id,
      name: item.name,
      amount: scaleAmount(item.amount, factor),
      photo: findFoodPhoto(item.name),
    });

  week.forEach((day, index) => {
    for (const recipe of Object.values(day)) {
      const factor = dailyPeople[index] / recipe.serves;
      for (const item of getShoppable(recipe)) {
        // Only in recipes that someone added. The app can't add these up.
        if (!item.food && !item.aisle) addTyped(`${recipe.id}/${item.id}/${index}`, item, factor);
        else add(toTotal(item).section === 'Pantry' ? pantryTotals : totals, item, factor);
      }
    }
  });

  const toItem = ([id, total]: [string, Total]): ShoppingItem => ({
    id,
    food: total.food,
    name: total.name,
    amount: formatAmount(total),
    photo: total.photo,
  });
  const pantry = [...pantryTotals].map(toItem);
  for (const [id, total] of pantryTotals) if (buy.includes(id)) totals.set(id, total);

  for (const { recipe, ingredientIds } of extras) {
    const factor = people / recipe.serves;
    for (const item of getShoppable(recipe)) {
      if (!ingredientIds.includes(item.id)) continue;
      if (item.food || item.aisle) add(totals, item, factor);
      else addTyped(`${recipe.id}/${item.id}`, item, factor);
    }
  }

  const sections: ShoppingSection[] = shoppingSections.map((title) => ({
    title,
    items: [...totals].filter(([, total]) => total.section === title).map(toItem),
  }));
  sections.push({ title: 'From your recipes', items: typedIn });
  sections.push({
    title: 'Added by you',
    items: typed.map((item) => ({ ...item, photo: findFoodPhoto(item.name) })),
  });

  return { sections: sections.filter((section) => section.items.length > 0), pantry };
}

/** The list for the trip to the store. Leaves out what is at home, or adds it when asked. */
export function buildTrip(
  { sections, pantry }: ReturnType<typeof buildShoppingList>,
  { have, skipsHave }: { have: FoodId[]; skipsHave: boolean }
) {
  const listed = sections.flatMap((section) => section.items);
  const atHome = [
    ...listed.filter((item) => item.food && have.includes(item.food)),
    ...pantry.filter((item) => !listed.some((other) => other.id === item.id)),
  ];
  if (skipsHave) {
    const trip = sections.map(({ title, items }) => ({
      title,
      items: items.filter((item) => !atHome.includes(item)),
    }));
    return { atHome, sections: trip.filter((section) => section.items.length > 0) };
  }
  const extra = atHome.filter((item) => !listed.includes(item));
  const other = sections.find((section) => section.title === 'Pantry')?.items ?? [];
  return {
    atHome,
    sections: [
      ...sections.filter((section) => section.title !== 'Pantry'),
      { title: 'Pantry', items: [...other, ...extra] },
    ].filter((section) => section.items.length > 0),
  };
}

/** The list as plain text, for sending to someone. */
export const toListText = (sections: ShoppingSection[], basket: string[]) =>
  sections
    .map(({ title, items }) => ({ title, items: items.filter(({ id }) => !basket.includes(id)) }))
    .filter(({ items }) => items.length > 0)
    .map(({ title, items }) =>
      [title, ...items.map((item) => `- ${[item.name, item.amount].filter(Boolean).join(', ')}`)].join(
        '\n'
      )
    )
    .join('\n\n');

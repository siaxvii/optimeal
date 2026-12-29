import { findFoodPhoto, getFood, shoppingSections, type FoodId } from '@/constants/foods';

import { getShoppable, type Recipe, type RecipeIngredient } from './recipe';
import { scaleAmount } from './recipe-text';
import { createStore } from './store';
import type { DayPlan } from './week';

type ShoppingState = {
  /** The Monday this list is for. A new week starts with an empty basket. */
  week: string;
  basket: string[];
  /** Ingredients added from a recipe, on top of the planned meals: recipe id to ingredient ids. */
  added: Record<string, string[]>;
};

const emptyList: ShoppingState = { week: '', basket: [], added: {} };
const store = createStore<ShoppingState>(emptyList, 'shopping');

const forWeek = (state: ShoppingState, week: string) =>
  state.week === week ? state : { ...emptyList, week };

export const useShopping = (week: string) => forWeek(store.useValue(), week);

export function toggleInBasket(week: string, id: string) {
  const { added, basket } = forWeek(store.get(), week);
  const next = basket.includes(id) ? basket.filter((other) => other !== id) : [...basket, id];
  store.set({ week, added, basket: next });
}

export function addToList(week: string, recipeId: string, ingredientIds: string[]) {
  const state = forWeek(store.get(), week);
  store.set({ ...state, added: { ...state.added, [recipeId]: ingredientIds } });
}

export function removeFromList(week: string, recipeId: string) {
  const state = forWeek(store.get(), week);
  const added = Object.fromEntries(Object.entries(state.added).filter(([id]) => id !== recipeId));
  store.set({ ...state, added });
}

export type ShoppingItem = {
  id: string;
  name: string;
  amount: string;
  photo?: ReturnType<typeof findFoodPhoto>;
};
export type ShoppingSection = { title: string; items: ShoppingItem[] };

function formatBuy(food: FoodId, total: number) {
  const { unit, step } = getFood(food);
  // The small margin stops 0.1 + 0.2 from being rounded up to the next step.
  const amount = Math.ceil(total / step - 1e-6) * step;
  return unit[0] ? `${amount} ${amount > 1 ? unit[1] : unit[0]}` : '';
}

/** Adds up everything for the planned meals, plus what was added from other recipes. */
export function buildShoppingList(
  week: DayPlan[],
  extras: { recipe: Recipe; ingredientIds: string[] }[],
  people: number
) {
  const totals = new Map<FoodId, number>();
  /** Seasonings and oils that the plan needs. Most people have them already. */
  const pantry = new Set<FoodId>();
  const typedIn: ShoppingItem[] = [];

  const add = (food: FoodId, amount: number) => totals.set(food, (totals.get(food) ?? 0) + amount);
  const scaledBuy = (recipe: Recipe, item: RecipeIngredient) =>
    ((item.buy ?? 0) * people) / recipe.serves;

  for (const recipe of week.flatMap((day) => Object.values(day))) {
    if (!recipe) continue;
    for (const item of getShoppable(recipe)) {
      if (!item.food) continue;
      if (getFood(item.food).section === 'Pantry') pantry.add(item.food);
      else add(item.food, scaledBuy(recipe, item));
    }
  }

  for (const { recipe, ingredientIds } of extras) {
    for (const item of getShoppable(recipe)) {
      if (!ingredientIds.includes(item.id)) continue;
      if (item.food) {
        add(item.food, scaledBuy(recipe, item));
        pantry.delete(item.food);
      } else {
        typedIn.push({
          id: `${recipe.id}/${item.id}`,
          name: item.name,
          amount: scaleAmount(item.amount, people / recipe.serves),
          photo: findFoodPhoto(item.name),
        });
      }
    }
  }

  const sections: ShoppingSection[] = shoppingSections.map((title) => ({
    title,
    items: [...totals]
      .filter(([food]) => getFood(food).section === title)
      .map(([food, total]) => {
        const { shopName, photo } = getFood(food);
        return { id: food, name: shopName, amount: formatBuy(food, total), photo };
      }),
  }));
  sections.push({ title: 'From your recipes', items: typedIn });

  return {
    sections: sections.filter((section) => section.items.length > 0),
    pantryCount: pantry.size,
  };
}

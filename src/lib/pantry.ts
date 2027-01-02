import { findFoodPhoto, foodIds, getFood, type Food, type FoodId } from '@/constants/foods';
import { recipes } from '@/constants/recipes';

import { kitchen } from './kitchen';
import { getItemKey, getShoppable, toSingular } from './recipe';
import { createStore } from './store';
import { addDays, formatDate, getToday } from './week';

export const places = ['Fridge', 'Freezer', 'Cupboard'] as const;
export type Place = (typeof places)[number];

/** "Out" is not one of them, because then it is no longer at home. */
export const levels = ['Full', 'Some', 'Low'] as const;
export type Level = (typeof levels)[number];

export type PantryDetails = {
  /** When it is not the usual name, such as "Baby spinach". */
  name?: string;
  amount?: string;
  left: Level;
  place: Place;
  /** Dates such as "2027-01-01". */
  bought?: string;
  expires?: string;
  /** Where it was bought. */
  store?: string;
};

type CatalogItem = {
  id: string;
  name: string;
  section: Food['section'];
  photo?: Food['photo'];
  uses: number;
};
export type PantryItem = PantryDetails & { id: string; name: string; photo?: Food['photo'] };

/** What is typed in the search for adding something. Cleared once it is added. */
export const addSearch = createStore({ query: '' });

/** Something nobody would buy, or that is always there. */
const isLeftOut = (name: string) => /\b(boiling|warm|cold|hot) water\b/i.test(name);

/** "Sweet Potatoes" as "Sweet potatoes". The library writes names in both ways. */
const toSentence = (name: string) => name.charAt(0) + name.slice(1).toLowerCase();

let catalog: { items: Map<string, CatalogItem>; ids: Map<string, string> } | undefined;

/** Everything our recipes use, and every name it goes by. */
function getCatalog() {
  if (catalog) return catalog;
  const items = new Map<string, CatalogItem>();
  const ids = new Map<string, string>();
  for (const id of foodIds) {
    const { name, shopName, photo, section } = getFood(id);
    items.set(id, { id, name, photo, section, uses: 0 });
    ids.set(toSingular(name), id).set(toSingular(shopName), id);
  }
  for (const item of recipes.flatMap(getShoppable)) {
    const id = getItemKey(item);
    const known = items.get(id);
    if (known) known.uses += 1;
    else if (item.aisle && !isLeftOut(item.name)) {
      items.set(id, { id, name: toSentence(item.name), photo: item.photo, section: item.aisle, uses: 1 });
    }
    if (items.has(id) && !ids.has(toSingular(item.name))) ids.set(toSingular(item.name), id);
  }
  catalog = { items, ids };
  return catalog;
}

/** Says something about the brand, size or cut, but not what the food is. */
const extraWords = new Set(
  (
    'baby large medium small extra jumbo mini organic fresh natural whole ripe raw sliced diced ' +
    'chopped shredded grated boneless skinless bone in lean low reduced fat free nonfat lowfat ' +
    'sodium unsalted salted plain original classic premium atlantic alaskan wild caught farm ' +
    'raised cage range grade hass roma russet gold yukon seedless brown white yellow red ' +
    'green crown floret fillet breast tender steak bunch bag pack loose'
  ).split(' ')
);

/** Finds "Large brown eggs" as eggs. Undefined when it is not something from our recipes. */
export function findCatalogItem(name: string): CatalogItem | undefined {
  const { items, ids } = getCatalog();
  const words = name.toLowerCase().replace(/[^a-z\u00c0-\u024f&' -]/g, ' ').split(/[\s-]+/).filter(Boolean);
  const find = (list: string[]) => {
    const id = ids.get(toSingular(list.join(' ')));
    return id === undefined ? undefined : items.get(id);
  };
  // Takes off one word at a time, from the end and then from the start.
  const isExtra = (word: string | undefined) =>
    word !== undefined && (extraWords.has(word) || extraWords.has(toSingular(word)));
  for (let start = 0; start < words.length; start += 1) {
    if (start > 0 && !isExtra(words[start - 1])) return undefined;
    for (let end = words.length; end > start; end -= 1) {
      if (end < words.length && !isExtra(words[end])) break;
      const found = find(words.slice(start, end));
      if (found) return found;
    }
  }
  return undefined;
}

/** All the words in the names of our ingredients, for reading receipts. */
export const getFoodWords = () =>
  new Set([...getCatalog().ids.keys()].flatMap((name) => name.split(/[^a-z\u00c0-\u024f]+/)));

/** The id for a name, so it counts for recipes and the shopping list when they use it too. */
export const toPantryId = (name: string) =>
  findCatalogItem(name)?.id ?? `item/${toSingular(name.trim())}`;

const normalize = (text: string) => text.trim().toLowerCase();

/** Names that start with the text go first, then the ones with a word that does. */
export function searchPantry(query: string, limit: number) {
  const text = normalize(query);
  const all = [...getCatalog().items.values()].sort((a, b) => b.uses - a.uses);
  if (!text) return all.filter(({ section }) => section !== 'Pantry').slice(0, limit);
  const rank = ({ name }: CatalogItem) => {
    const lower = name.toLowerCase();
    if (lower === text || toSingular(lower) === toSingular(text)) return 0;
    if (lower.startsWith(text)) return 1;
    return lower.includes(` ${text}`) ? 2 : 3;
  };
  return all
    .map((item) => ({ item, rank: rank(item) }))
    .filter((match) => match.rank < 3)
    .sort((a, b) => a.rank - b.rank)
    .slice(0, limit)
    .map(({ item }) => item);
}

/** Where most people keep it. */
export function getUsualPlace(name: string): Place {
  const text = name.toLowerCase();
  const section = findCatalogItem(name)?.section;
  if (/\bfrozen|ice cream|sorbet|popsicle/.test(text)) return 'Freezer';
  if (/\b(canned|tinned|dried|powder|condensed|evaporated|coconut milk|stock|broth)\b/.test(text)) {
    return 'Cupboard';
  }
  if (section === 'Protein') {
    return /tofu|tempeh|ham\b|bacon|chorizo|sausage|salami|prosciutto|pepperoni|smoked|deli|hot dog/.test(text)
      ? 'Fridge'
      : 'Freezer';
  }
  if (section === 'Dairy and eggs') return 'Fridge';
  if (section === 'Produce') {
    const isDry =
      /onion|potato|garlic|shallot|banana|pumpkin|squash|yam\b/.test(text) &&
      !/green|spring|summer|blossom/.test(text);
    return isDry ? 'Cupboard' : 'Fridge';
  }
  if (section) return 'Cupboard';
  return /milk|juice|cheese|yogh?urt|cream|butter\b|salad|salsa|hummus|dip\b|cheddar|mozzarella|gouda|brie|feta|provolone/.test(text)
    ? 'Fridge'
    : 'Cupboard';
}

/** One item at home. Things that were only ticked get the usual name and place. */
export function getPantryItem(id: string, details: Record<string, PantryDetails>): PantryItem {
  const known = getCatalog().items.get(id);
  const typed = id.replace(/^item\//, '');
  const saved: Partial<PantryDetails> = details[id] ?? {};
  const name = saved.name ?? known?.name ?? typed.charAt(0).toUpperCase() + typed.slice(1);
  return {
    left: 'Full',
    place: getUsualPlace(name),
    ...saved,
    id,
    name,
    photo: known?.photo ?? findFoodPhoto(name),
  };
}

/** Everything at home. What was added last is first. */
export const getPantryItems = ({ have, details }: ReturnType<typeof kitchen.get>) =>
  have.map((id) => getPantryItem(id, details)).reverse();

/** Adds items, or replaces what we knew about them when they were bought again. */
export function addToPantry(items: (PantryDetails & { id: string })[]) {
  const { have, details } = kitchen.get();
  const ids = items.map(({ id }) => id);
  kitchen.set({
    have: [...have.filter((id) => !ids.includes(id)), ...new Set(ids)],
    details: {
      ...details,
      ...Object.fromEntries(items.map(({ id, ...rest }) => [id, rest])),
    },
    updated: getToday(),
  });
}

export function updatePantryItem(id: string, changes: PantryDetails) {
  const { details } = kitchen.get();
  kitchen.set({ details: { ...details, [id]: changes }, updated: getToday() });
}

export function removeFromPantry(ids: string[]) {
  const { have, details } = kitchen.get();
  if (!ids.some((id) => have.includes(id))) return;
  kitchen.set({
    have: have.filter((id) => !ids.includes(id)),
    details: Object.fromEntries(Object.entries(details).filter(([id]) => !ids.includes(id))),
    updated: getToday(),
  });
}

/** Ticks things without saying more about them. */
export function tickAtHome(ids: string[]) {
  const { have } = kitchen.get();
  const added = ids.filter((id) => !have.includes(id));
  if (added.length > 0) kitchen.set({ have: [...have, ...added], updated: getToday() });
}

/** How many days before the date to say "Use soon". */
const soonDays = 3;

const toDays = (from: string, to: string) =>
  Math.round((Date.parse(`${to}T12:00:00Z`) - Date.parse(`${from}T12:00:00Z`)) / 86_400_000);

export const isUseSoon = ({ expires }: PantryItem, today: string) =>
  expires !== undefined && expires <= addDays(today, soonDays);

/** Such as "2 days", "Today" or "Past date". */
export function describeExpiry(expires: string, today: string) {
  const days = toDays(today, expires);
  if (days < 0) return 'Past date';
  if (days === 0) return 'Today';
  return days === 1 ? '1 day' : `${days} days`;
}

/** Such as "Today" or "Dec 27, 2026". */
export const describeDate = (date: string, today: string) =>
  date === today ? 'Today' : `${formatDate(date)}, ${date.slice(0, 4)}`;

/** Such as "updated today". */
export function describeUpdated(updated: string, today: string) {
  const days = toDays(updated, today);
  if (days <= 0) return 'updated today';
  return days === 1 ? 'updated yesterday' : `updated ${formatDate(updated)}`;
}

type Unit = { one: string; many: string; start: number; step: number };

const toPlural = (word: string) => {
  if (/(tomato|potato|mango)$/.test(word)) return `${word}es`;
  if (/[^aeiou]y$/.test(word)) return `${word.slice(0, -1)}ies`;
  return word.endsWith('s') ? word : `${word}s`;
};
const unit = (one: string, many = `${one}s`, start = 1, step = 1): Unit => ({ one, many, start, step });

const isCounted =
  /(avocado|lemon|lime|pepper|cucumber|carrot|tomato|potato|onion|shallot|apple|banana|orange|mango|peach|pear|plum|zucchini|eggplant|leek|beet|aubergine|courgette|kiwi|grapefruit|squash|radish|turnip|parsnip|corn)$/;

/** How it is counted when someone adds it by hand, such as eggs by the half dozen. */
export function getUnit(name: string): Unit {
  const item = findCatalogItem(name);
  const text = toSingular(name.trim());
  if (/\beggs?$/.test(text)) return unit('egg', 'eggs', 12, 6);
  if (item && item.id in foodUnits) return foodUnits[item.id as FoodId] as Unit;
  if (/\bfrozen\b/.test(text)) return unit('bag');
  if (item?.section === 'Produce') {
    if (isCounted.test(text)) return unit(text, toPlural(text));
    if (/garlic|lettuce|cabbage|cauliflower|celery|fennel/.test(text)) return unit('head');
    return unit('bunch', 'bunches');
  }
  if (item?.section === 'Protein') return unit('lb', 'lb', 1, 0.5);
  if (/milk|cream|juice/.test(text)) return unit('carton');
  if (/oil|vinegar|sauce|ketchup|syrup|extract|wine/.test(text)) return unit('bottle');
  if (/canned|beans?\b|chickpea|stock|broth/.test(text)) return unit('can');
  if (/sugar|flour|rice|pasta|chips/.test(text)) return unit('bag');
  if (item?.section === 'Pantry') return unit('jar');
  return unit('pack');
}

const foodUnits: Partial<Record<FoodId, Unit>> = {
  spinach: unit('bag'),
  broccoli: unit('head'),
  berries: unit('pack'),
  yogurt: unit('tub'),
  tofu: unit('pack'),
  bread: unit('loaf', 'loaves'),
  blackBeans: unit('can'),
  quinoa: unit('bag'),
  rice: unit('bag'),
  oats: unit('bag'),
  spaghetti: unit('pack'),
  pesto: unit('jar'),
  parmesan: unit('pack'),
  honey: unit('jar'),
};

/** Such as "12 eggs" or "1.5 lb". */
export const formatCount = (count: number, { one, many }: Unit) =>
  `${count} ${count === 1 ? one : many}`;

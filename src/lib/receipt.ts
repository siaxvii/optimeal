import { stores } from '@/constants/stores';

import {
  findCatalogItem,
  formatCount,
  getFoodWords,
  getUnit,
  getUsualPlace,
  toPantryId,
  type Place,
} from './pantry';
import { parseIngredient } from './recipe-text';
import { createStore } from './store';
import { addDays, getToday } from './week';

/** What was read from a receipt, before it is matched with our ingredients. */
export type ReceiptLine = {
  /** As printed, such as "LRG BRN EGGS 12". */
  text: string;
  /** In plain words. Missing when it can't be made out. */
  name?: string;
  amount?: string;
};
export type ReceiptText = { store?: string; date?: string; lines: ReceiptLine[] };

export type ReceiptItem = {
  key: string;
  text: string;
  /** Empty until someone names it. */
  name: string;
  amount: string;
  place: Place;
  expires?: string;
  isPicked: boolean;
};
export type Receipt = { store?: string; bought: string; items: ReceiptItem[] };

/** The receipt that is being checked, and what was added from the last one. */
export const receiptStore = createStore<{ receipt: Receipt | null; added: Place[]; ticked: number }>({
  receipt: null,
  added: [],
  ticked: 0,
});

/** Some text in a photo, and where the middle of its left and right side are, in pixels. */
export type TextPiece = { text: string; startX: number; startY: number; endX: number; endY: number };

const getMiddle = (values: number[]) =>
  [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)] ?? 0;
const getWidth = ({ startX, startY, endX, endY }: TextPiece) => Math.hypot(endX - startX, endY - startY);

/** Puts the text of a photo back in rows. An item and its price are often found as two pieces. */
export function joinPieces(pieces: TextPiece[]) {
  // The widest pieces say the most about how far the receipt is tilted.
  const wide = [...pieces].sort((a, b) => getWidth(b) - getWidth(a));
  const long = wide.slice(0, Math.max(5, Math.ceil(wide.length / 4)));
  const tilt = getMiddle(long.map((piece) => Math.atan2(piece.endY - piece.startY, piece.endX - piece.startX)));
  const flat = pieces
    .map(({ text, startX, startY }) => ({
      text,
      x: startX * Math.cos(tilt) + startY * Math.sin(tilt),
      y: startY * Math.cos(tilt) - startX * Math.sin(tilt),
    }))
    .sort((a, b) => a.y - b.y);
  // About the width of one letter, which is a little over half of the space between rows.
  const letter = getMiddle(long.map((piece) => getWidth(piece) / piece.text.length));

  const rows: (typeof flat)[] = [];
  for (const piece of flat) {
    const row = rows.at(-1);
    const middle = row ? row.reduce((sum, { y }) => sum + y, 0) / row.length : -Infinity;
    if (row && piece.y - middle < letter * 0.9) row.push(piece);
    else rows.push([piece]);
  }
  return rows
    .map((row) => row.sort((a, b) => a.x - b.x).map(({ text }) => text).join(' '))
    .join('\n');
}

/** How stores shorten words. */
const shortWords: Record<string, string> = {
  alm: 'almond', atl: 'atlantic', avo: 'avocado', bby: 'baby', bcn: 'bacon', bf: 'beef',
  blk: 'black', blu: 'blue', bnls: 'boneless', bnna: 'banana', brd: 'bread', brn: 'brown',
  broc: 'broccoli', brst: 'breast', btr: 'butter', buttr: 'butter', ched: 'cheddar',
  chdr: 'cheddar', chkn: 'chicken', ckn: 'chicken', chix: 'chicken', chs: 'cheese',
  chse: 'cheese', choc: 'chocolate', cil: 'cilantro', crm: 'cream', crn: 'corn', crrt: 'carrot',
  crwn: 'crown', cuke: 'cucumber', eng: 'english', flr: 'flour', flt: 'fillet', frsh: 'fresh', frz: 'frozen',
  frzn: 'frozen', grk: 'greek', grlc: 'garlic', grn: 'green', grnd: 'ground', jce: 'juice',
  lrg: 'large', lg: 'large', lttce: 'lettuce', med: 'medium', mlk: 'milk', mshrm: 'mushroom',
  mush: 'mushroom', mozz: 'mozzarella', onin: 'onion', org: 'organic', parm: 'parmesan',
  pnt: 'peanut', pot: 'potato', ptato: 'potato', rst: 'roast', shrd: 'shredded', shred: 'shredded', sknls: 'skinless', slmn: 'salmon',
  sltd: 'salted', spag: 'spaghetti', spch: 'spinach', spnch: 'spinach', straw: 'strawberry',
  strwb: 'strawberry', swt: 'sweet', tom: 'tomato', tmto: 'tomato', tky: 'turkey', trky: 'turkey',
  unslt: 'unsalted', veg: 'vegetable', whl: 'whole', wht: 'white', wtr: 'water', yel: 'yellow', ygt: 'yogurt', yog: 'yogurt',
  zuc: 'zucchini', zucc: 'zucchini',
};

/** Words that are food, but not in the names of our ingredients. */
const moreWords =
  'almond coffee tea juice soda cereal granola crackers chips cookies salsa hummus tortilla ' +
  'tortillas bagel bagels muffin muffins pizza waffles pretzels popcorn snack bar bars salad mix ' +
  'kit wrap wraps rolls buns oat water sparkling jam jelly pickles guacamole frozen skim percent ' +
  'roma vine seedless russet gala fuji honeycrisp sliced shredded chopped thick thin whole wheat ' +
  'sourdough multigrain reduced fat nonfat vanilla plain broth stock root cauliflower tilapia fillet';
/** In front of a name, but not worth showing. */
const fillerWords = new Set(
  (
    'organic large medium small extra jumbo fresh natural atlantic boneless skinless hass premium ' +
    'grade crown value great gal gallon'
  ).split(' ')
);
/** Brands of the stores themselves. */
const storeWords = new Set(['heb', 'hcf', 'kro', 'kroger', 'gv', 'gg', 'mm', 'wf', 'ww', 'tj', 'sig', 'pb', 'pbx', 'lucerne']);

const notItems =
  /\b(sub ?-?total|total|tax|change|cash|visa|mastercard|amex|debit|credit|balance|tend(er)?|card|acct|auth|approv|ref|savings?|saved|coupon|discount|loyalty|member|points|thank|cashier|register|reg|lane|store ?#|st#|phone|tel|www|https?|items? (sold|purchased)|receipt|return|survey|welcome|open \d|deposit|crv|bottle dep|invoice|trans|terminal|payment|paid|due|you|snap|ebt|wic)\b/i;
const notFood =
  /\b(bag fee|paper (towel|plate|bag)s?|towels?|toilet|bath tissue|tissues?|napkins?|detergent|soap|shampoo|conditioner|toothpaste|batter(y|ies)|trash|foil|bleach|sponges?|diapers?|wipes|dog|cat|litter|magazine|gift|candles?|deodorant|razor|cleaner)\b/i;

// After a price there is often a letter for tax. In a photo that can look like any other mark.
const price = /\$?\s?-?\d+[.,]\s?(?:\d{2}|\d[^\s\w]|[^\s\w]\d)(?![\d/])[.,:;]?(?:\s*-)?(?:\s*[^\s\d]{1,3}|\s\d)?\s*$/;
// A price that was read wrong, such as "2:54 8". It still means that the line is an item.
const blurredPrice = /\s\$?\d{1,3}[.,:]\s?\d\S{0,3}(?:\s\S{1,3})?$/;
const weight = /^(\d+(?:\.\d+)?)\s*([l1]bs?|kg|oz)\b.*(@|\/)/i;
const quantity = /^(\d{1,2})[.,]?\s*(?:@|x\s*\$?\d|for\b)/i;

const pad = (value: string) => value.padStart(2, '0');

/** Finds "01/01/2027". Dates that are not real, or still to come, are left out. */
function findDate(text: string, today: string) {
  const iso = /\b(20\d{2})-(\d{2})-(\d{2})\b/.exec(text);
  const us = /\b(\d{1,2})[/-](\d{1,2})[/-](\d{4}|\d{2})\b/.exec(text);
  const date = iso
    ? iso[0]
    : us && `${us[3].length === 2 ? '20' : ''}${us[3]}-${pad(us[1])}-${pad(us[2])}`;
  return toPastDate(date ?? undefined, today);
}

/** A receipt can't be from the future, and one from years ago was read wrong. */
export function toPastDate(date: string | undefined, today: string) {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return undefined;
  const parsed = new Date(`${date}T12:00:00Z`);
  const isReal = !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
  return isReal && date <= today && date >= addDays(today, -365) ? date : undefined;
}

const toLetters = (text: string) => text.toLowerCase().replace(/[^a-z]/g, '');

/** Stores that are on receipts, but that we can't order from. */
const otherStores = [
  'Trader Joe’s', 'Costco', 'Aldi', 'Lidl', 'Sam’s Club', 'Sprouts Farmers Market', 'Central Market',
  'Food Lion', 'Harris Teeter', 'Vons', 'Winn-Dixie',
];
const storeNames = [...stores.map(({ name }) => name), ...otherStores];

/** Writes the name as we do, such as "H-E-B" for "HEB". */
export function findStoreName(text: string) {
  const letters = toLetters(text);
  return storeNames.find((name) => letters.startsWith(toLetters(name)));
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Takes the size off the end: "OLIVE OIL 500" is 500 ml of olive oil. */
function splitSize(text: string) {
  const match =
    /^(.*?[a-z)%].*?)\s+(?:(\d+(?:\.\d+)?)\s*(lbs?|oz|ct|ea|pk|g|kg|ml|l|gal|dz)?|(ea|ct|lb)\s*(\d+))$/i.exec(text);
  if (!match) return { rest: text, amount: '' };
  const count = match[2] ?? match[5];
  const unit = (match[3] ?? match[4] ?? '').toLowerCase().replace(/^lbs$/, 'lb');
  const value = Number(count);
  const isLiquid = /\b(oil|vinegar|milk|juice|sauce|water|syrup)\b/i.test(match[1]);
  // Without a unit, small numbers are how many there are and large ones are a size.
  const guess = value <= 24 ? '' : value < 100 ? 'oz' : isLiquid ? 'ml' : 'g';
  const shown = ['ct', 'ea', 'pk'].includes(unit) ? '' : unit || guess;
  return { rest: match[1], amount: shown === 'dz' ? `${value * 12}` : [count, shown].filter(Boolean).join(' ') };
}

/** Whether two words are the same but for one letter. */
const isOneOff = (word: string, other: string) =>
  word.length === other.length && [...word].filter((letter, index) => letter !== other[index]).length === 1;

/** Writes a word in full, and fixes what a photo often gets wrong: "BR0WN" and "AVOCAPO". */
function toFullWord(read: string, words: Set<string>) {
  const word = /[a-z].*[a-z]/.test(read)
    ? read.replace(/0/g, 'o').replace(/1/g, 'l').replace(/5/g, 's')
    : read;
  const isKnown = (text: string) => words.has(text) || fillerWords.has(text);
  if (shortWords[word]) return shortWords[word];
  const forms = [word, word.replace(/s$/, ''), word.replace(/es$/, ''), word.replace(/ies$/, 'y')];
  if (forms.some(isKnown)) return word;
  const close = word.length > 4 ? [...words].filter((other) => isOneOff(word, other)) : [];
  return close.length === 1 ? close[0] : undefined;
}

/** Reads one line, such as "HEB BBY SPNCH". The name is missing when a word is not known. */
function readItem(line: string, words: Set<string>): ReceiptLine {
  const text = line.replace(/\s+/g, ' ').trim();
  // "2LB" and "8 OZ" are often read as "21B" and "8 0Z".
  const fixed = text.replace(/(\d)[1i|]b\b/i, '$1lb').replace(/(\d\s?)0[z2]$/i, '$1oz');
  const many = /^(\d{1,2})\s*x?\s+(?=[a-z])/i.exec(fixed);
  const { rest, amount } = splitSize(many ? fixed.slice(many[0].length) : fixed);
  const parts = rest.toLowerCase().split(/[\s/.,&-]+/).filter((word) => /[a-z]/.test(word));
  while (parts.length > 1 && storeWords.has(parts[0])) parts.shift();

  const full = parts.map((word) => toFullWord(word, words));
  const isKnown = !full.includes(undefined);
  const name = full.filter((word) => word && !fillerWords.has(word)).join(' ');
  return {
    text,
    name: isKnown && name ? name : undefined,
    amount: amount || (many && Number(many[1]) > 1 ? many[1] : undefined),
  };
}

/** Reads the text of a receipt, or a list or order email that someone pasted. */
export function parseReceiptText(text: string, today = getToday()): ReceiptText {
  const words = new Set([
    ...getFoodWords(),
    ...Object.values(shortWords),
    ...moreWords.split(' '),
  ]);
  const rows: string[] = [];
  for (const row of text.split(/\r?\n/).map((line) => line.trim())) {
    const last = rows.at(-1);
    // A price on its own goes with the item above it.
    if (last && !price.test(last) && row.replace(price, '') === '') rows[rows.length - 1] = `${last} ${row}`;
    else if (/[a-z\d]/i.test(row)) rows.push(row);
  }
  // A pasted list has no prices. On a receipt, only the lines with a price are items.
  const hasPrices = rows.filter((row) => price.test(row)).length > 1;
  const store = rows.slice(0, 5).map(findStoreName).find(Boolean);
  const date = rows.map((row) => findDate(row, today)).find(Boolean);

  const lines: ReceiptLine[] = [];
  for (const row of rows) {
    const last = lines.at(-1);
    // "1.25 lb @ 2.99/lb" and "2 @ 1.50" say how much of the item above it.
    const more = weight.exec(row) ?? quantity.exec(row);
    if (more) {
      if (last && !last.amount) last.amount = [more[1], more[2]?.toLowerCase().replace('1b', 'lb')].filter(Boolean).join(' ');
      continue;
    }
    const cost = price.test(row) ? price : blurredPrice;
    if (hasPrices && !cost.test(row)) continue;
    // "TOTA]" is a total too.
    if (notItems.test(row.replace(/[\]|]/g, 'l')) || notFood.test(row) || findDate(row, today)) continue;
    // Takes off the price, and the number of the product in front.
    const item = row.replace(hasPrices ? cost : price, '').replace(/^\d{5,}\s*/, '').replace(/\s\d{5,}[a-z]?\b/i, '').trim();
    if (!/[a-z]{2}/i.test(item) || (!hasPrices && findStoreName(item))) continue;
    if (hasPrices) lines.push(readItem(item, words));
    else {
      // Someone wrote this, so the words are right as they are.
      const { name, amount } = parseIngredient(item);
      lines.push({ text: item, name, amount: amount.replace(/ whole\b/, '') });
    }
  }
  return { store, date, lines };
}

const isCount = (amount: string) => /^\d+$/.test(amount);

/** Turns what was read into a list to check. The same food on two lines is one item. */
export function toReceipt({ store, date, lines }: ReceiptText, today = getToday()): Receipt {
  const items: ReceiptItem[] = [];
  lines.forEach(({ text, name: read = '', amount = '' }, index) => {
    const known = read ? findCatalogItem(read) : undefined;
    const name = capitalize(read.trim());
    const same = name ? items.find((item) => toPantryId(item.name) === toPantryId(name)) : undefined;
    if (same) {
      if (isCount(same.amount || '1') && isCount(amount || '1')) {
        same.amount = String(Number(same.amount || 1) + Number(amount || 1));
      }
      return;
    }
    items.push({
      key: `${index}/${text}`,
      text,
      // "Brown eggs" are just eggs, but baby spinach and chicken breast say something.
      name: known?.id === 'eggs' ? known.name : name,
      amount,
      place: getUsualPlace(name),
      isPicked: name !== '',
    });
  });
  return {
    store: store ? (findStoreName(store) ?? store) : undefined,
    bought: toPastDate(date, today) ?? today,
    items,
  };
}

/** Changes the receipt that is being checked. */
export function updateReceipt(changes: Partial<Receipt>) {
  const { receipt } = receiptStore.get();
  if (receipt) receiptStore.set({ receipt: { ...receipt, ...changes } });
}

export function updateReceiptItem(key: string, changes: Partial<ReceiptItem>) {
  const { receipt } = receiptStore.get();
  if (!receipt) return;
  updateReceipt({
    items: receipt.items.map((item) => (item.key === key ? { ...item, ...changes } : item)),
  });
}

export const removeReceiptItem = (key: string) =>
  updateReceipt({ items: receiptStore.get().receipt?.items.filter((item) => item.key !== key) });

/** The items that are ticked, ready for the pantry. */
export const getPicked = ({ items, bought, store }: Receipt) =>
  items
    .filter(({ isPicked, name }) => isPicked && name)
    .map(({ name, amount, place, expires }) => ({
      id: toPantryId(name),
      name: findCatalogItem(name)?.name === name ? undefined : name,
      // "12" on its own says little once the receipt is gone.
      amount: isCount(amount) ? formatCount(Number(amount), toCounted(name)) : amount || undefined,
      left: 'Full' as const,
      place,
      bought,
      expires,
      store,
    }));

/** "3 lemons", but "2 packs" of something that is not counted one by one. */
function toCounted(name: string) {
  const unit = getUnit(name);
  return unit.one === 'lb' ? { ...unit, one: 'pack', many: 'packs' } : unit;
}

/** Such as "5 in the fridge, 2 in the freezer and 2 in the cupboard." */
export function describePlaces(added: Place[]) {
  const parts = (['Fridge', 'Freezer', 'Cupboard'] as const).flatMap((place) => {
    const count = added.filter((other) => other === place).length;
    return count > 0 ? [`${count} in the ${place.toLowerCase()}`] : [];
  });
  const last = parts.pop();
  return parts.length > 0 ? `${parts.join(', ')} and ${last}.` : `${last ?? ''}.`;
}

/** The receipt from the design, for trying this out where photos can't be read. */
export function getSampleReceipt(today = getToday()): ReceiptText {
  const [year, month, day] = addDays(today, -1).split('-');
  const receipt = parseReceiptText(
    `H-E-B
${month}/${day}/${year} 10:42
HEB BBY SPNCH 2.48
ORG GRK YGT 32 4.97
LRG BRN EGGS 12 3.12
ATL SALMON FLT 9.84
BROCCOLI CRWN 1.76
CHKN BRST BNLS 7.31
HASS AVOCADO 4 3.50
OLIVE OIL 500 6.98
BROWN RICE 2LB 2.14
LEMON EA 3 1.50
SUBTOTAL 43.60
TOTAL 43.60`,
    today
  );
  // One item is left without a name, to show what that looks like.
  const lines = receipt.lines.map((line) =>
    line.text.includes('YGT') ? { ...line, name: undefined } : line
  );
  return { ...receipt, lines };
}

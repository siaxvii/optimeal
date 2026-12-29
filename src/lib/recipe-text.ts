import type { AmountRow } from './recipe';

const fractions: Record<string, string> = {
  '½': '1/2', '⅓': '1/3', '⅔': '2/3', '¼': '1/4', '¾': '3/4', '⅛': '1/8', '⅜': '3/8', '⅝': '5/8',
  '⅞': '7/8',
};

const units = [
  'cups?', 'c', 'tablespoons?', 'tbsps?', 'tbs', 'teaspoons?', 'tsps?', 'ounces?', 'oz', 'pounds?',
  'lbs?', 'grams?', 'g', 'kilograms?', 'kg', 'milliliters?', 'millilitres?', 'ml', 'liters?',
  'litres?', 'l', 'pints?', 'quarts?', 'cloves?', 'cans?', 'tins?', 'jars?', 'packages?', 'packs?',
  'packets?', 'bunch(?:es)?', 'heads?', 'slices?', 'sticks?', 'stalks?', 'sprigs?', 'handfuls?',
  'pinch(?:es)?', 'dash(?:es)?', 'fillets?', 'pieces?', 'loaf', 'loaves', 'whole',
];
const number = String.raw`\d+(?:[.,]\d+)?(?:\s*/\s*\d+)?(?:\s+\d+\s*/\s*\d+)?`;
const quantityPattern = new RegExp(
  String.raw`^(${number}(?:\s*(?:-|–|to|x)\s*${number})?)\s*(?:(${units.join('|')})\b\.?)?\s*(\([^)]*\))?\s*`,
  'i'
);

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

function cleanLine(line: string) {
  return line
    .replace(/[½⅓⅔¼¾⅛⅜⅝⅞]/g, (sign) => ` ${fractions[sign]}`)
    .replace(/^[\s•▢☐●○◦·*–—-]+/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Splits "1 cup red lentils" into an amount and a name. The amount is empty when there is none. */
export function parseIngredient(line: string): AmountRow {
  const text = cleanLine(line);
  const match = quantityPattern.exec(text);
  const rest = match ? text.slice(match[0].length).replace(/^of\s+/i, '') : text;
  if (!match || rest === '') return { amount: '', name: capitalize(text) };

  const [, quantity, unit, note] = match;
  const amount = [quantity.replace(/\s*\/\s*/g, '/'), unit?.toLowerCase() ?? 'whole', note]
    .filter(Boolean)
    .join(' ');
  return { amount, name: capitalize(rest.replace(/^,\s*/, '')) };
}

/** Shown as chips. The rest are offered after "+ More". */
export const commonSeasonings = ['Salt', 'Cumin', 'Black pepper', 'Paprika'];
export const moreSeasonings = [
  'Smoked paprika', 'Garlic powder', 'Onion powder', 'Chili powder', 'Chili flakes', 'Oregano',
  'Thyme', 'Rosemary', 'Basil', 'Turmeric', 'Cinnamon', 'Ginger', 'Coriander', 'Curry powder',
  'Bay leaf', 'Nutmeg',
];
const seasoningNames: Record<string, string> = {
  pepper: 'Black pepper',
  'salt and pepper': 'Salt and pepper',
  'red pepper flakes': 'Chili flakes',
  'chilli flakes': 'Chili flakes',
  'chilli powder': 'Chili powder',
  'bay leaves': 'Bay leaf',
  ...Object.fromEntries(
    [...commonSeasonings, ...moreSeasonings].map((name) => [name.toLowerCase(), name])
  ),
};

/** The name of the seasoning, or undefined when it is something else, such as a bell pepper. */
export function findSeasoning(name: string): string | undefined {
  const text = name.toLowerCase().split(/,| to taste|\(/)[0].trim();
  if (seasoningNames[text]) return seasoningNames[text];
  // Fresh herbs and ginger root are shopping, not something from a jar.
  const plain = text.replace(/^((freshly|ground|dried|sea|kosher|table|fine|coarse|cracked)\s+)+/, '');
  return seasoningNames[plain];
}

/** The first cooking time in the text, in minutes. For "3 to 4 minutes" it is 3. */
export function findMinutes(text: string): number | undefined {
  const match = new RegExp(
    String.raw`(${number})(?:\s*(?:-|–|to)\s*${number})?\s*(?:more\s+)?(hours?|hrs?|minutes?|mins?)\b`,
    'i'
  ).exec(cleanLine(text));
  if (!match) return undefined;
  const value = Math.round(toNumber(match[1]) * (/^h/i.test(match[2]) ? 60 : 1));
  return value > 0 && value <= 24 * 60 ? value : undefined;
}

export type ImportedRecipe = {
  name: string;
  servings: string;
  minutes: string;
  ingredients: string[];
  steps: string[];
  author?: string;
};

/** Makes a short title from the start of a step. */
export function toStepTitle(text: string) {
  const sentence = text.split(/[.!:;,]\s/)[0].replace(/[.!:;,]$/, '');
  if (sentence.length <= 40) return capitalize(sentence);
  const cut = sentence.slice(0, 40);
  return `${capitalize(cut.slice(0, cut.lastIndexOf(' ')))}…`;
}

const ingredientHeading = /^(ingredients?|you.ll need|what you need|shopping list)\b[^a-z]*$/i;
const stepHeading =
  /^(instructions?|directions?|method|steps?|preparation|how to make( it)?|recipe steps)\b[^a-z]*$/i;
const endHeading = /^(notes?|nutrition|tips?|storage|equipment|video)\b[^a-z]*$/i;
const servingsPattern = /\b(?:serves|servings?|yields?|makes)\s*:?\s*(\d+)|\b(\d+)\s*servings?\b/i;
const totalTimePattern = /\b(?:total|ready in|cook(?:ing)? time|time)\b[^\d]{0,12}(\d.*)/i;

/** Sorts pasted text into ingredients and steps. The person always checks the result. */
export function parseRecipeText(text: string): ImportedRecipe {
  const result: ImportedRecipe = { name: '', servings: '', minutes: '', ingredients: [], steps: [] };
  let section: 'start' | 'ingredients' | 'steps' | 'end' = 'start';
  const start: string[] = [];

  for (const raw of text.split(/\r?\n/)) {
    const line = cleanLine(raw.replace(/#\w+/g, ''));
    if (!line) continue;
    if (ingredientHeading.test(line)) section = 'ingredients';
    else if (stepHeading.test(line)) section = 'steps';
    else if (section !== 'start' && endHeading.test(line)) section = 'end';
    else if (section === 'ingredients') {
      // Sub-headings, such as "For the sauce:", are not ingredients.
      if (!line.endsWith(':')) result.ingredients.push(line);
    } else if (section === 'steps') {
      const step = line.replace(/^(?:step\s*)?\d+\s*[.):-]\s*/i, '').replace(/^step\s*\d+$/i, '');
      if (step) result.steps.push(step);
    } else if (section === 'start') start.push(line);
  }

  const [title, ...rest] = start;
  const servings = servingsPattern.exec(start.join('\n'));
  result.servings = servings?.[1] ?? servings?.[2] ?? '';
  // Either "Total time: 35 min", or a line with only "35 minutes".
  const time =
    totalTimePattern.exec(start.join('\n'))?.[1] ??
    start.find((line) => /^\d[\d\s/]*(hours?|hrs?|minutes?|mins?)\.?$/i.test(line));
  result.minutes = String((time && findMinutes(time)) ?? '');

  if (title && !quantityPattern.test(title)) result.name = title.slice(0, 80);
  // Captions often have no headings. Lines that start with an amount are the ingredients.
  if (result.ingredients.length === 0 && result.steps.length === 0) {
    for (const line of result.name ? rest : start) {
      const numbered = /^(?:step\s*)?\d+\s*[.):]\s+(.+)/i.exec(line);
      if (servingsPattern.test(line) || /^(total|cook|prep|ready)\b.{0,12}\d/i.test(line)) continue;
      if (numbered) result.steps.push(numbered[1]);
      else if (quantityPattern.test(line) && line.length < 80) result.ingredients.push(line);
      else if (result.ingredients.length > 0) result.steps.push(line);
    }
  }
  return result;
}

const entities: Record<string, string> = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', deg: '°', frac12: '½', frac14: '¼',
  frac34: '¾', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', ndash: '–', mdash: '—', eacute: 'é',
};

/** Turns HTML into plain text. */
export function toPlainText(html: unknown): string {
  if (typeof html !== 'string') return '';
  const decode = (text: string) =>
    text.replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (entity, decimal, hex, name) => {
      if (name) return entities[name.toLowerCase()] ?? entity;
      const code = decimal ? Number(decimal) : Number.parseInt(hex, 16);
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
    });
  // Twice, because many sites encode the text again inside their recipe data.
  return decode(decode(html.replace(/<[^>]+>/g, ' ')))
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

type Json = Record<string, unknown>;
const isObject = (value: unknown): value is Json => typeof value === 'object' && value !== null;
const toList = (value: unknown): unknown[] =>
  Array.isArray(value) ? value : value === undefined || value === null ? [] : [value];

function findRecipe(value: unknown): Json | undefined {
  for (const entry of toList(value)) {
    if (!isObject(entry)) continue;
    if (toList(entry['@type']).includes('Recipe')) return entry;
    const nested = findRecipe(entry['@graph']) ?? findRecipe(entry.mainEntity);
    if (nested) return nested;
  }
  return undefined;
}

/** Turns "PT1H30M" into 90. */
function toMinutes(duration: unknown) {
  const match = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?/i.exec(String(duration ?? ''));
  if (!match) return 0;
  return Number(match[1] ?? 0) * 1440 + Number(match[2] ?? 0) * 60 + Number(match[3] ?? 0);
}

function readSteps(value: unknown): string[] {
  return toList(value).flatMap((entry) => {
    if (typeof entry === 'string') {
      const lines = entry.split(/\r?\n|<br\s*\/?>|<\/p>|<\/li>/i).map(toPlainText);
      return lines.filter(Boolean);
    }
    if (!isObject(entry)) return [];
    if (entry.itemListElement && !entry.text) return readSteps(entry.itemListElement);
    return [toPlainText(entry.text ?? entry.name)].filter(Boolean);
  });
}

/** Reads the recipe data that most recipe sites put in their pages for search engines. */
export function parseRecipePage(html: string): ImportedRecipe {
  let recipe: Json | undefined;
  const scripts = html.matchAll(
    /<script[^>]*type=["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi
  );
  for (const [, json] of scripts) {
    try {
      recipe ??= findRecipe(JSON.parse(json));
    } catch {
      // Some sites have broken data in one block and good data in the next.
    }
  }

  const title =
    /<meta[^>]+property=["']og:title["'][^>]*content="([^"]*)"/i.exec(html)?.[1] ??
    /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1];

  const total = toMinutes(recipe?.totalTime);
  const minutes = total || toMinutes(recipe?.prepTime) + toMinutes(recipe?.cookTime);
  const author = toList(recipe?.author)[0];
  const authorName = toPlainText(isObject(author) ? author.name : author);

  return {
    name: (toPlainText(recipe?.name) || toPlainText(title)).slice(0, 80),
    servings: /\d+/.exec(toList(recipe?.recipeYield).join(' '))?.[0] ?? '',
    minutes: minutes > 0 ? String(minutes) : '',
    ingredients: toList(recipe?.recipeIngredient).map(toPlainText).filter(Boolean),
    steps: readSteps(recipe?.recipeInstructions),
    author: authorName || undefined,
  };
}

function toNumber(text: string) {
  return text
    .replace(/\s*\/\s*/g, '/')
    .trim()
    .split(/\s+/)
    .reduce((sum, part) => {
      const [top, bottom] = part.replace(',', '.').split('/').map(Number);
      return sum + (bottom ? top / bottom : top);
    }, 0);
}

const niceFractions: [number, string][] = [
  [0, ''], [1 / 4, '1/4'], [1 / 3, '1/3'], [1 / 2, '1/2'], [2 / 3, '2/3'], [3 / 4, '3/4'], [1, ''],
];

/** Such as 1.5 as "1 1/2". */
function toFractionText(value: number) {
  const base = Math.floor(value);
  const [closest, label] = niceFractions.reduce((best, next) =>
    Math.abs(next[0] - (value - base)) < Math.abs(best[0] - (value - base)) ? next : best
  );
  const whole = closest === 1 ? base + 1 : base;
  return [whole > 0 && String(whole), label].filter(Boolean).join(' ') || '1/4';
}

/** Changes "1/2 cup" to "1 cup" when cooking for twice as many people. */
export function scaleAmount(amount: string, factor: number) {
  const match = new RegExp(String.raw`^${number}`).exec(amount);
  if (!match || factor === 1) return amount;
  const scaled = toNumber(match[0]) * factor;
  if (!Number.isFinite(scaled)) return amount;
  const rest = amount.slice(match[0].length);
  // Ranges, such as "2-3 cloves", are left as they are.
  if (/^\s*(-|–|to\b)/.test(rest)) return amount;
  // Nobody buys a third of an onion.
  const text = /^\s*whole/i.test(rest) ? String(Math.ceil(scaled - 1e-9)) : toFractionText(scaled);
  return `${text}${rest}`;
}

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

/** Such as "45 min", "2 hr" or "1 hr 10 min". */
export function formatMinutes(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const rest = minutes % 60;
  return `${Math.floor(minutes / 60)} hr${rest > 0 ? ` ${rest} min` : ''}`;
}

/** Changes "bake for 70 minutes" into "bake for 1 hr 10 min". Shorter times stay as written. */
export const toHours = (text: string) =>
  text.replace(
    /(?<![\d.:/])(\d{2,4})(?:\s*(?:-|–|to)\s*(\d{2,4}))?[\s-]*(?:minutes?|mins?)\b/gi,
    (written, first: string, last?: string) => {
      if (Math.max(Number(first), Number(last ?? 0)) < 60) return written;
      return [first, last].flatMap((time) => (time ? formatMinutes(Number(time)) : [])).join(' to ');
    }
  );

export type ImportedRecipe = {
  name: string;
  servings: string;
  minutes: string;
  ingredients: string[];
  steps: string[];
  author?: string;
};

const shortTitle = 16;
const longTitle = 56;

/** Makes a short title from the start of a step. */
export function toStepTitle(text: string) {
  // "Meanwhile" and "In a large bowl" don't say what to do, so the title starts after them.
  const action = text.replace(
    /^(?:(?:meanwhile|in the meantime|first|firstly|next|then|now|finally|after that|(?:in|on|using) an? [^,.;:]{3,30}|in the same [^,.;:]{3,20})[,:]?\s+)(?=\S+\s+\S)/i,
    (start) => (/[,:]\s+$/.test(start) || /^(then|now|next|finally)\s/i.test(start) ? '' : start)
  );
  // "When the sauce has thickened, stir in the prawns" is about the prawns.
  const [, afterClause] =
    action.match(/^(?:while|when|once|after|as|though|although|before|with)\b[^,.;:]*,\s+(\S+\s.+)/is) ?? [];
  const parts = (afterClause ?? action).split(/(?<=[.!:;,])\s+/);
  // One word, such as "Add", needs what comes after it. So does "If you use canned beans".
  let sentence = parts[0];
  if ((!/\s/.test(sentence) || /^if\b/i.test(sentence)) && !/[.!]$/.test(sentence) && parts[1]) sentence += ` ${parts[1]}`;
  sentence = sentence.replace(/[.!:;,]$/, '').replace(/ (and|then|or|when)$/i, '');
  // Half of an "if" sentence says something else, so it stays whole.
  if (sentence.length <= longTitle || /^if\b/i.test(sentence)) return capitalize(sentence);
  // Ends before a new thought, so the title is never cut off halfway. The step has the rest.
  // Not after "you will need", which has to go on.
  const pauses =
    /(?<!\b(?:need|needs|want|have|has|going|able|used|ready|like|try))(?:,? (?:and|until|then|so|while|for|to|with|before|making)\b)/g;
  const places = / (?:\(|–|in|into|on|over|from|against|as)(?:\b| )/g;
  const findEnds = (pattern: RegExp) => [...sentence.matchAll(pattern)].map(({ index }) => index);
  const findEnd = (pattern: RegExp) =>
    findEnds(pattern).findLast((index) => index >= shortTitle && index <= longTitle);
  const end =
    findEnd(pauses) ??
    findEnd(places) ??
    [...findEnds(pauses), ...findEnds(places)]
      .filter((index) => index > longTitle)
      .sort((a, b) => a - b)[0];
  return capitalize(sentence.slice(0, end).replace(/,? (?:and|then|or|when)$/i, ''));
}

/** What a step says after its title. Empty when the title says it all. */
export function getStepRest({ title, detail }: { title: string; detail: string }) {
  const text = detail.trim();
  if (!text.toLowerCase().startsWith(title.toLowerCase())) return text;
  const rest = text.slice(title.length);
  // The title can end in the middle of a sentence. That sentence has to stay whole.
  return /^([.!]|$)/.test(rest) ? rest.replace(/^[.!]\s*/, '') : text;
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

const teaspoons: Record<string, number> = { tsp: 1, tbsp: 3 };

/** Adds up spoons, such as "1/2 tsp" and "1 tbsp". Other amounts are left out. */
export function sumSpoons(amounts: string[], factors: number[]) {
  const total = amounts.reduce((sum, amount, index) => {
    const match = new RegExp(String.raw`^(${number})\s*(tsp|tbsp)$`).exec(amount);
    return match ? sum + toNumber(match[1]) * teaspoons[match[2]] * factors[index] : sum;
  }, 0);
  if (total <= 0) return '';
  return total < 3 ? `${toFractionText(total)} tsp` : `${toFractionText(total / 3)} tbsp`;
}

type Unit = { name: string; many?: string; size: number };
const unitNames: [RegExp, Unit][] = [
  [/^kg\b|^kilo/i, { name: 'g', size: 1000 }],
  [/^(g|grams?)\b/i, { name: 'g', size: 1 }],
  [/^(l|lit(?:re|er)s?)\b/i, { name: 'ml', size: 1000 }],
  [/^ml\b/i, { name: 'ml', size: 1 }],
  [/^(lbs?|pounds?)\b/i, { name: 'oz', size: 16 }],
  [/^(oz|ounces?)\b/i, { name: 'oz', size: 1 }],
  [/^tbsp\b/i, { name: 'tsp', size: 3 }],
  [/^tsp\b/i, { name: 'tsp', size: 1 }],
  [/^cups?\b/i, { name: 'cup', many: 'cups', size: 1 }],
  [/^cloves?\b/i, { name: 'clove', many: 'cloves', size: 1 }],
  [/^(cans?|tins?)\b/i, { name: 'can', many: 'cans', size: 1 }],
  [/^slices?\b/i, { name: 'slice', many: 'slices', size: 1 }],
  [/^sprigs?\b/i, { name: 'sprig', many: 'sprigs', size: 1 }],
  [/^(bunch|bunches)\b/i, { name: 'bunch', many: 'bunches', size: 1 }],
  [/^(sticks?|stalks?)\b/i, { name: 'stick', many: 'sticks', size: 1 }],
  [/^(pinch|dash|splash|sprig|drizzle)/i, { name: '', size: 0 }],
];
const wholeUnit: Unit = { name: 'whole', size: 1 };

function formatTotal(name: string, total: number, many = name) {
  if (name === 'g' || name === 'ml') {
    const [large, unit] = name === 'g' ? ['kg', 'g'] : ['l', 'ml'];
    const rounded = Math.ceil(total / 5) * 5;
    return rounded >= 1000 ? `${Math.round(rounded / 100) / 10} ${large}` : `${rounded} ${unit}`;
  }
  if (name === 'oz') return total >= 16 ? `${toFractionText(total / 16)} lb` : `${toFractionText(total)} oz`;
  if (name === 'tsp') return total < 3 ? `${toFractionText(total)} tsp` : `${toFractionText(total / 3)} tbsp`;
  if (name === 'cup') return `${toFractionText(total)} ${total > 1 ? many : name}`;
  const count = Math.ceil(total - 1e-9);
  return `${count} ${count > 1 ? many : name}`;
}

/** Adds up amounts for the shopping list: "200 g", "1 kg" and "2 tbsp" are "1.2 kg + 2 tbsp". */
export function sumAmounts(amounts: string[], factors: number[]) {
  const totals = new Map<string, { total: number; many?: string }>();
  amounts.forEach((amount, index) => {
    for (const part of amount.split(' + ')) {
      const fruit = /^(?:the )?(?:juice|zest).*\bof (\d+(?:\/\d+)?|one|a)\b/i.exec(part);
      const match = new RegExp(String.raw`^(${number})(?:\s*(?:-|–|to)\s*${number})?\s*(.*)$`).exec(part);
      if (!fruit && !match) continue;
      const value = fruit
        ? /^\d/.test(fruit[1]) ? toNumber(fruit[1]) : 1
        : toNumber((match as RegExpExecArray)[1]);
      const rest = match?.[2] ?? '';
      const unit = (!fruit && unitNames.find(([pattern]) => pattern.test(rest))?.[1]) || wholeUnit;
      if (unit.size === 0 || !Number.isFinite(value)) continue;
      const before = totals.get(unit.name)?.total ?? 0;
      totals.set(unit.name, { total: before + value * unit.size * factors[index], many: unit.many });
    }
  });
  const text = [...totals].map(([name, { total, many }]) => formatTotal(name, total, many)).join(' + ');
  // Such as "handful", which only says something for one recipe.
  return text || (amounts.length === 1 && !/taste|serve|required|garnish|topping/i.test(amounts[0]) ? amounts[0] : '');
}

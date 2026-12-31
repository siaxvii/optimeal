import { matchesAllergen } from './allergens';
import { getHolidayRule, type Holiday } from './holiday';
import { getMealNeeds, isShared, justYou, type Household } from './household';
import type { OnboardingAnswers } from './onboarding-answers';
import { getShoppable, isWellKnown, type Recipe } from './recipe';
import { fitsNeeds, getConflicts, getSafeRecipes, matchesCuisine } from './recipe-filters';

export const mealSlots = ['Breakfast', 'Lunch', 'Dinner'] as const;
export type MealSlot = (typeof mealSlots)[number];
export const mealTypes = [...mealSlots, 'Snack', 'Dessert'] as const;
export type MealType = (typeof mealTypes)[number];

export type DayPlan = Partial<Record<MealType, Recipe>>;

/** Planned meals as saved: "2/Dinner" (day of the week, Monday is 0) to a recipe id. */
export type Meals = Record<string, string>;

export const getMealKey = (day: number, type: MealType) => `${day}/${type}`;
export function parseMealKey(key: string) {
  const [day, type] = key.split('/');
  return { day: Number(day), type: type as MealType };
}

/** Desserts are for two days a week. */
const dessertDays = [2, 5];
const weekdayCount = 5;
const daysPerWeek = 7;

/** Every meal to plan in a week, such as 21 for three meals a day. */
export function getMealKeys(types: readonly string[]) {
  return Array.from({ length: daysPerWeek }, (_, day) =>
    mealTypes
      .filter((type) => types.includes(type) && (type !== 'Dessert' || dessertDays.includes(day)))
      .map((type) => getMealKey(day, type))
  ).flat();
}

/** How often one recipe can come back in a week before we ask. */
const getMaxUses = (type: MealType) => (type === 'Breakfast' ? 3 : 1);

/** How many breakfasts to repeat when cooking ahead. */
const prepBreakfasts = 1;

/** A number from 0 to 1 that is always the same for the same text. */
function hash(text: string) {
  let value = 2166136261;
  for (let index = 0; index < text.length; index++) {
    value = Math.imul(value ^ text.charCodeAt(index), 16777619);
  }
  return ((value ^ (value >>> 15)) >>> 0) / 2 ** 32;
}

/** Whether a recipe suits a time of day. People can still pick anything themselves. */
export function fitsMeal(recipe: Recipe, type: MealType) {
  if (type === 'Breakfast') return recipe.course === 'Breakfast';
  if (type === 'Dessert') return recipe.course === 'Dessert' || recipe.extras?.includes(type);
  if (type === 'Snack') return recipe.course === 'Side' || recipe.extras?.includes(type);
  return recipe.course === 'Main';
}

/** Someone's own recipe has no diet labels, so only its ingredients are checked. */
export const canPlan = (recipe: Recipe, needs: OnboardingAnswers) =>
  recipe.isOwn
    ? getConflicts(recipe, needs.neverInclude).length === 0
    : fitsNeeds(recipe, needs);

export function isDisliked(recipe: Recipe, avoid: string[]) {
  return avoid.some((item) =>
    getShoppable(recipe).some((ingredient) => matchesAllergen(ingredient.name, item))
  );
}

/** The most minutes for dinner on a weeknight. */
export function getWeeknightLimit(weeknightTime: string) {
  const minutes = Number.parseInt(weeknightTime, 10);
  return Number.isNaN(minutes) ? Infinity : minutes;
}

export type PlanOptions = {
  /** Meals that stay as they are. */
  keep?: Meals;
  /** The plan before this one. Its meals are avoided. */
  previous?: Meals;
  /** Fills every meal, even when recipes have to come back often. */
  repeats?: boolean;
  /** Uses at most this many different recipes, for cooking ahead. */
  variety?: number;
  /** Picks recipes that reheat well first. */
  reheats?: boolean;
  /** The others who eat along with the shared meals. */
  home?: Household;
};

/** Picks the meals for a week. Meals that nothing fits are left out. */
export function planMeals(
  answers: OnboardingAnswers,
  {
    keep = {},
    previous = {},
    repeats = false,
    variety,
    reheats = false,
    home = justYou,
  }: PlanOptions = {}
): Meals {
  const getSafe = (type: MealType) => getSafeRecipes(getMealNeeds(answers, home, type));
  const limit = getWeeknightLimit(answers.weeknightTime);
  const meals: Meals = { ...keep };
  const uses = new Map<string, number>();
  for (const id of Object.values(keep)) uses.set(id, (uses.get(id) ?? 0) + 1);
  const getUses = (recipe: Recipe) => uses.get(recipe.id) ?? 0;

  const disliked = new Map<Recipe, boolean>();
  const isLiked = (recipe: Recipe) => {
    const known = disliked.get(recipe) ?? isDisliked(recipe, answers.avoid);
    disliked.set(recipe, known);
    return !known;
  };
  // Few breakfasts and desserts have a cuisine, so it only counts for lunch and dinner.
  const isFavorite = (recipe: Recipe) =>
    recipe.course !== 'Main' || matchesCuisine(recipe, answers.cuisines);
  const isQuickEnough = (recipe: Recipe, day: number, type: MealType) =>
    type !== 'Dinner' ||
    day >= weekdayCount ||
    limit === Infinity ||
    (recipe.minutes > 0 && recipe.minutes <= limit);

  // Mixes the recipes. The same plan before gives the same order, so counting the meals first and
  // planning them after that has the same result.
  const seed = JSON.stringify(previous);
  const order = new Map<string, number>();
  const getOrder = ({ id }: Recipe) => {
    const known = order.get(id) ?? hash(seed + id);
    order.set(id, known);
    return known;
  };

  let batch: Recipe[] | undefined;
  if (variety !== undefined) {
    const score = (recipe: Recipe) =>
      (isLiked(recipe) ? 0 : 4) +
      (isFavorite(recipe) ? 0 : 2) +
      (isWellKnown(recipe) ? 0 : 1.5) +
      (reheats && !recipe.reheats ? 1 : 0) +
      getOrder(recipe);
    const pick = (type: MealType, count: number) =>
      getSafe(type)
        .filter((recipe) => fitsMeal(recipe, type))
        .sort((a, b) => score(a) - score(b))
        .slice(0, count);
    batch = [
      ...pick('Breakfast', prepBreakfasts),
      // The same mains are for lunch and dinner, so they have to fit whoever eats along.
      ...pick(isShared(home, 'Dinner') ? 'Dinner' : 'Lunch', variety - prepBreakfasts),
      ...pick('Snack', prepBreakfasts),
      ...pick('Dessert', prepBreakfasts),
    ];
  }

  const getChoices = (day: number, type: MealType) => {
    const all = getSafe(type);
    // A recipe cooked ahead for one kind of meal can be used for another with other people.
    const safe = batch ? all.filter((recipe) => batch.includes(recipe)) : all;
    let fits = safe.filter((recipe) => fitsMeal(recipe, type));
    // Some diets have no breakfasts yet. Filling the week matters more then.
    if (fits.length === 0 && type === 'Breakfast' && (repeats || batch !== undefined)) {
      fits = safe.filter((recipe) => fitsMeal(recipe, 'Lunch'));
    }
    const isAllowed = (recipe: Recipe) =>
      batch !== undefined || repeats || getUses(recipe) < getMaxUses(type);
    const wanted = fits.filter(
      (recipe) => isAllowed(recipe) && isFavorite(recipe) && isQuickEnough(recipe, day, type)
    );
    // Dislikes are used only when nothing else fits. Allergies and diets always count.
    const liked = wanted.filter(isLiked);
    if (liked.length > 0) return liked;
    if (wanted.length > 0) return wanted;
    return repeats || batch !== undefined ? fits : [];
  };

  for (const key of getMealKeys(answers.mealTypes)) {
    if (meals[key]) continue;
    const { day, type } = parseMealKey(key);
    const choices = getChoices(day, type);
    if (choices.length === 0) continue;

    const today = mealTypes.map((other) => meals[getMealKey(day, other)]);
    const cost = (recipe: Recipe) =>
      (today.includes(recipe.id) ? 100 : 0) +
      (previous[key] === recipe.id ? 50 : 0) +
      getUses(recipe) * 2 +
      // Everyday recipes first. The others fill in when those run out.
      (isWellKnown(recipe) ? 0 : 6) +
      getOrder(recipe);
    const pick = choices.reduce((best, next) => (cost(next) < cost(best) ? next : best));
    meals[key] = pick.id;
    uses.set(pick.id, getUses(pick) + 1);
  }
  return meals;
}

/** How many meals can be planned, and what changing one answer adds. */
export function countMatches(answers: OnboardingAnswers, options: PlanOptions = {}) {
  const count = (changes: Partial<OnboardingAnswers> = {}) =>
    Object.keys(planMeals({ ...answers, ...changes }, options)).length;
  const found = count();
  return {
    found,
    total: getMealKeys(answers.mealTypes).length,
    addsWithTime: count({ weeknightTime: longerTime }) - found,
    addsWithCuisines: count({ cuisines: [] }) - found,
  };
}
export const longerTime = '45 min';

/** What everyone at the table avoids at this meal, with the guests from holiday mode. */
export function getDayNeeds(
  answers: OnboardingAnswers,
  home: Household,
  holiday: Holiday | null,
  date: string,
  type: MealType
): OnboardingAnswers {
  const needs = getMealNeeds(answers, home, type);
  const guests = getHolidayRule(holiday, date)?.neverInclude ?? [];
  return { ...needs, neverInclude: [...new Set([...needs.neverInclude, ...guests])] };
}

type ResolveOptions = {
  answers: OnboardingAnswers;
  home: Household;
  find: (id: string) => Recipe | undefined;
  holiday: Holiday | null;
  /** The dates of the seven days, such as "2026-12-23". */
  dates: string[];
};

/**
 * Turns saved meals into recipes. It checks every meal again, because allergies can change after
 * the week was planned, and applies holiday mode without changing what was saved.
 */
export function resolveWeek(meals: Meals, options: ResolveOptions): DayPlan[] {
  const { answers, home, find, holiday, dates } = options;
  /** Used up last, so one recipe does not fill the week. */
  const replacements: Recipe[] = [];

  return dates.map((date, day) => {
    const rule = getHolidayRule(holiday, date);
    const plan: DayPlan = {};
    if (rule?.kind === 'away') return plan;

    const maxMinutes = rule?.kind === 'easy' ? rule.maxMinutes : Infinity;
    const isQuick = ({ minutes }: Recipe) =>
      maxMinutes === Infinity || (minutes > 0 && minutes <= maxMinutes);

    for (const type of mealTypes) {
      const id = meals[getMealKey(day, type)];
      if (!id || (rule?.kind === 'easy' && type !== 'Dinner')) continue;
      const needs = getDayNeeds(answers, home, holiday, date, type);
      const recipe = find(id);
      if (recipe && canPlan(recipe, needs) && isQuick(recipe)) {
        plan[type] = recipe;
        continue;
      }
      const others = getSafeRecipes(needs).filter(
        (other) => isQuick(other) && fitsMeal(other, type)
      );
      const cost = (other: Recipe) =>
        (replacements.includes(other) ? 2 : 0) + (isDisliked(other, answers.avoid) ? 1 : 0);
      const best = others.reduce<Recipe | undefined>(
        (pick, next) => (pick === undefined || cost(next) < cost(pick) ? next : pick),
        undefined
      );
      if (best) {
        plan[type] = best;
        replacements.push(best);
      }
      // A longer dinner is better than none.
      else if (recipe && canPlan(recipe, needs)) plan[type] = recipe;
    }
    return plan;
  });
}

export const getPlanned = (day: DayPlan) =>
  mealTypes.flatMap((type) => (day[type] ? [{ type, recipe: day[type] }] : []));

/** Such as "1 meal" or "21 meals". */
export const plural = (count: number, one: string, many = `${one}s`) =>
  `${count} ${count === 1 ? one : many}`;

const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const months = [
  'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October',
  'November', 'December',
];

/** Today as text, such as "2026-12-23", in the time zone of the phone. */
export function getToday(now = new Date()) {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** The dates of the week that holds this day, starting on Monday. */
export function getWeekDates(today: string) {
  const [year, month, day] = today.split('-').map(Number);
  // Midday in UTC, so no clock change can move it to another day.
  const date = new Date(Date.UTC(year, month - 1, day, 12));
  const todayIndex = (date.getUTCDay() + 6) % 7;

  const days = weekdays.map((weekday, index) => {
    const current = new Date(date);
    current.setUTCDate(date.getUTCDate() + index - todayIndex);
    const monthName = months[current.getUTCMonth()];
    const dayOfMonth = current.getUTCDate();
    return {
      weekday,
      dayOfMonth,
      month: monthName.slice(0, 3),
      label: `${weekday}, ${monthName} ${dayOfMonth}`,
      key: current.toISOString().slice(0, 10),
    };
  });

  const [first, last] = [days[0], days[6]];
  const end = first.month === last.month ? last.dayOfMonth : `${last.month} ${last.dayOfMonth}`;
  return { days, todayIndex, range: `${first.month} ${first.dayOfMonth} to ${end}` };
}

/** A date such as "2026-12-23" as "Dec 23". */
export function formatDate(date: string) {
  const [, month, day] = date.split('-').map(Number);
  return `${months[month - 1].slice(0, 3)} ${day}`;
}

/** Moves a date such as "2026-12-23" by a number of days. */
export function addDays(date: string, count: number) {
  const next = new Date(`${date}T12:00:00Z`);
  next.setUTCDate(next.getUTCDate() + count);
  return next.toISOString().slice(0, 10);
}

/** The days of a month for a calendar that starts on Monday. Empty cells are undefined. */
export function getMonth(year: number, month: number) {
  const first = new Date(Date.UTC(year, month, 1, 12));
  const count = new Date(Date.UTC(year, month + 1, 0, 12)).getUTCDate();
  const before = (first.getUTCDay() + 6) % 7;
  const start = first.toISOString().slice(0, 10);
  return {
    title: `${months[first.getUTCMonth()]} ${first.getUTCFullYear()}`,
    cells: Array.from({ length: Math.ceil((before + count) / 7) * 7 }, (_, index) =>
      index < before || index >= before + count ? undefined : addDays(start, index - before)
    ),
  };
}

/** How many people eat a shared meal. It decides how much to buy. */
export function getPeople({ household, familyServings }: OnboardingAnswers, others = 0) {
  const usual =
    household === 'solo'
      ? 1
      : household === 'family'
        ? Number.parseInt(familyServings, 10) || 4
        : 2;
  return Math.max(usual, others + 1);
}

/** The people at each day of the week, with the guests from holiday mode. */
export const getDailyPeople = (people: number, holiday: Holiday | null, dates: string[]) =>
  dates.map((date) => people + (getHolidayRule(holiday, date)?.guests ?? 0));

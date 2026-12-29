import { recipes } from '@/constants/recipes';

import { matchesAllergen } from './allergens';
import type { OnboardingAnswers } from './onboarding-answers';
import { getShoppable, type Recipe } from './recipe';
import { fitsNeeds } from './recipe-filters';

export const mealSlots = ['Breakfast', 'Lunch', 'Dinner'] as const;
export type MealSlot = (typeof mealSlots)[number];

/** A slot is empty when no recipe is safe for this person. */
export type DayPlan = Record<MealSlot, Recipe | undefined>;

// TODO: Replace with generated meals. This is the week in Figma, Monday to Sunday.
const [salmon, burrito, pasta, tofu, toast, yogurt] = recipes;
const sampleWeek: Record<MealSlot, Recipe>[] = [
  { Breakfast: yogurt, Lunch: burrito, Dinner: salmon },
  { Breakfast: yogurt, Lunch: tofu, Dinner: pasta },
  { Breakfast: yogurt, Lunch: burrito, Dinner: salmon },
  { Breakfast: toast, Lunch: pasta, Dinner: tofu },
  { Breakfast: yogurt, Lunch: salmon, Dinner: burrito },
  { Breakfast: tofu, Lunch: toast, Dinner: pasta },
  { Breakfast: burrito, Lunch: pasta, Dinner: yogurt },
];

/** The sample week, with every meal that does not fit this person replaced. */
export function buildWeek(answers: OnboardingAnswers): DayPlan[] {
  const isDisliked = (recipe: Recipe) =>
    answers.avoid.some((item) =>
      getShoppable(recipe).some((ingredient) => matchesAllergen(ingredient.name, item))
    );
  const safe = recipes.filter((recipe) => fitsNeeds(recipe, answers));
  const liked = safe.filter((recipe) => !isDisliked(recipe));
  // Dislikes are left out when possible. Allergies and diets always are.
  const choices = liked.length > 0 ? liked : safe;

  const uses = new Map<Recipe, number>();
  const use = (recipe: Recipe) => {
    uses.set(recipe, (uses.get(recipe) ?? 0) + 1);
    return recipe;
  };

  return sampleWeek.map((sample) => {
    const day: DayPlan = { Breakfast: undefined, Lunch: undefined, Dinner: undefined };
    for (const slot of mealSlots) {
      if (choices.includes(sample[slot])) day[slot] = use(sample[slot]);
    }
    for (const slot of mealSlots) {
      if (day[slot] || choices.length === 0) continue;
      const today = Object.values(day);
      const cost = (recipe: Recipe) =>
        (today.includes(recipe) ? 100 : 0) + (uses.get(recipe) ?? 0);
      day[slot] = use(choices.reduce((best, next) => (cost(next) < cost(best) ? next : best)));
    }
    return day;
  });
}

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

/** How many people eat. It decides how much to buy. */
export function getPeople({ household, familyServings }: OnboardingAnswers) {
  if (household === 'solo') return 1;
  if (household === 'family') return Math.max(Number.parseInt(familyServings, 10) || 4, 1);
  return 2;
}

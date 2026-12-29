import { joinNames } from './allergens';
import type { Recipe } from './recipe';
import { addDays, formatDate, getPlanned, getWeekDates, plural, type DayPlan } from './week';

export const prepWeekdays = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

/** Food from the fridge is good for the day it is cooked and the three days after. */
const fridgeDays = 4;

/** Rough times for one cook, taken from Figma. */
const tasks: { title: string; minutes: number; foods: Record<string, RegExp> }[] = [
  {
    title: 'Cook grains',
    minutes: 25,
    foods: {
      quinoa: /quinoa/i,
      rice: /\brice$/i,
      couscous: /couscous/i,
      pasta: /spaghetti|macaroni|pasta|penne|linguine|rigatoni|farfalle|fettuccine/i,
    },
  },
  {
    title: 'Roast vegetables',
    minutes: 30,
    foods: {
      broccoli: /broccoli/i,
      peppers: /bell pepper|^(red|green|yellow|mixed|romano) peppers?$/i,
      carrots: /carrot/i,
      potatoes: /potato(es)?$/i,
      eggplant: /aubergine|eggplant|egg plants/i,
      squash: /squash|pumpkin$/i,
      zucchini: /zucchini|courgette/i,
    },
  },
  {
    title: 'Cook proteins',
    minutes: 25,
    foods: {
      chicken: /^chicken(?!.*(stock|bouillon|liver))/i,
      beef: /^(?!.*(stock|gravy|tomato)).*(beef|steak)/i,
      pork: /^(pork|minced pork|ground pork)/i,
      lamb: /^lamb(?!.*(stock|fat))/i,
      turkey: /turkey/i,
      tofu: /tofu/i,
      fish: /salmon|\bcod$|haddock|white fish|trout|\bhake/i,
      shrimp: /shrimp$|prawn/i,
      beans: /(black|kidney|white|haricot|pinto|butter|cannellini) beans?$|chickpeas|lentils/i,
    },
  },
  {
    title: 'Make sauces',
    minutes: 10,
    foods: {
      'soy sauce': /soy sauce/i,
      pesto: /pesto/i,
      'curry paste': /curry paste/i,
      'tomato sauce': /passata|tomato sauce|(chopped|canned|diced) tomatoes/i,
      tahini: /tahini/i,
    },
  },
];
const packing = { title: 'Pack containers', detail: 'Label with the date', minutes: 15 };

const uses = (recipe: Recipe, food: RegExp) =>
  recipe.ingredients.some((item) => food.test(item.name));

const joinFoods = (names: string[]) => {
  const text = joinNames(names);
  return text[0].toUpperCase() + text.slice(1);
};

/**
 * What to cook on a prep day for the days until the next one. Next week is not planned yet, so
 * days after Sunday use the same weekdays of this week.
 */
export function getPrepDay(plan: DayPlan[], weekday: string, prepDays: string[], today: string) {
  const { days, todayIndex } = getWeekDates(today);
  const index = days.findIndex((day) => day.weekday === weekday);
  const date = addDays(today, (index - todayIndex + 7) % 7);

  const covered = [index];
  while (covered.length < fridgeDays) {
    const next = (index + covered.length) % 7;
    if (prepDays.includes(days[next].weekday)) break;
    covered.push(next);
  }

  const usesPrep = ({ recipe }: ReturnType<typeof getPlanned>[number]) =>
    tasks.some(({ foods }) => Object.values(foods).some((food) => uses(recipe, food)));
  const meals = covered.flatMap((day) => getPlanned(plan[day]).filter(usesPrep));

  const steps = tasks.flatMap(({ title, minutes, foods }) => {
    const names = Object.entries(foods)
      .filter(([, food]) => meals.some(({ recipe }) => uses(recipe, food)))
      .map(([name]) => name);
    return names.length > 0 ? [{ title, minutes, detail: joinFoods(names) }] : [];
  });
  if (steps.length > 0) steps.push(packing);

  const portions = new Map<string, number>();
  for (const { recipe } of meals) portions.set(recipe.name, (portions.get(recipe.name) ?? 0) + 1);

  return {
    date,
    steps,
    minutes: steps.reduce((sum, step) => sum + step.minutes, 0),
    mealCount: meals.length,
    labels: [...portions].map(([name, count]) => ({
      name,
      count,
      made: formatDate(date),
      eatBy: formatDate(addDays(date, fridgeDays - 1)),
    })),
  };
}

const escapeHtml = (text: string) =>
  text.replace(
    /[&<>"']/g,
    (character) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character] as string
  );

/** A page to print, with one label for every meal. */
export function toLabelPage(labels: ReturnType<typeof getPrepDay>['labels']) {
  const boxes = labels.flatMap(({ name, count, made, eatBy }) =>
    Array.from(
      { length: count },
      () =>
        `<div><b>${escapeHtml(name)}</b><p>Made ${made}</p><p>From the fridge: eat by ${eatBy}</p></div>`
    )
  );
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${plural(boxes.length, 'container label')}</title><style>
body { margin: 24px; font-family: sans-serif; color: #10211d; }
div { display: inline-block; box-sizing: border-box; width: 47%; margin: 1%; padding: 14px; border: 1px solid #5b716b; border-radius: 8px; vertical-align: top; break-inside: avoid; }
b { font-size: 18px; } p { margin: 6px 0 0; font-size: 14px; }
</style></head><body>${boxes.join('')}</body></html>`;
}

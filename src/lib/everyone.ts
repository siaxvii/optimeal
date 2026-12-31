import { joinNames, matchesAllergen, mentionsAllergen } from './allergens';
import { toAllergyName, toPossessive, type Needs } from './household';
import { getShoppable, type Recipe, type RecipeIngredient, type RecipeStep } from './recipe';
import { fitsNeeds } from './recipe-filters';

/** Someone at the table. Your own name is "You". */
export type Eater = Needs & { name: string };

export type EveryoneSwap = {
  from: string;
  to: string;
  /** Such as "Gluten free for Maya. Check the label". */
  reason: string;
};

type Rule = {
  /** The whole name of the ingredient. A name with anything else in it is not swapped. */
  from: RegExp;
  /** How the steps talk about it. */
  says: RegExp;
  to: string;
  /** What is gone after the swap. */
  solves: string[];
  /** What the new ingredient has, or can have. */
  contains?: string[];
  /** When it is not used one to one. */
  amount?: string;
  /** Fits in a sentence in the same place. Otherwise the step says what to use. */
  isAlike?: boolean;
  note?: string;
  /** Nothing else is in it, so there is no label to check. */
  isPure?: boolean;
  /** Baking needs more than another ingredient. */
  notForBaking?: boolean;
};

const gluten = ['Wheat', 'Gluten', 'FODMAPs'];
const dairy = ['Milk', 'Lactose', 'FODMAPs'];

/**
 * Only swaps that keep the dish the same, and that take out what they should. Meat, fish, eggs,
 * cheese and bread are left out, because the cooking changes with them.
 */
const rules: Rule[] = [
  {
    from: /^(light |dark |low[- ]sodium )?soy sauce$/i,
    says: /\b(light |dark )?soy( sauce)?\b/gi,
    to: 'Tamari',
    solves: gluten,
    contains: ['Soy'],
    isAlike: true,
  },
  {
    from: /^(light |dark |low[- ]sodium )?soy sauce$/i,
    says: /\b(light |dark )?soy( sauce)?\b/gi,
    to: 'Coconut aminos',
    solves: [...gluten, 'Soy'],
    contains: ['FODMAPs'],
    isAlike: true,
  },
  {
    from: /^((minced |chopped |fresh )?garlic|garlic cloves?|cloves? of garlic)$/i,
    says: /\b(garlic cloves?|cloves? of garlic|garlic)\b/gi,
    to: 'Chive oil',
    solves: ['FODMAPs'],
    amount: '1 tbsp',
    isPure: true,
  },
  {
    from: /^garlic powder$/i,
    says: /\bgarlic( powder)?\b/gi,
    to: 'Chive oil',
    solves: ['FODMAPs'],
    amount: '1 tsp',
    isAlike: true,
    isPure: true,
  },
  {
    from: /^((yellow |red |white |brown |small |medium |large |chopped )*onions?|shallots?)$/i,
    says: /\b((yellow |red |white |brown )?onions?|shallots?)\b/gi,
    to: 'Scallion greens',
    solves: ['FODMAPs'],
    amount: '1 bunch',
    note: 'Leave out the white part, and add them near the end.',
    isPure: true,
  },
  {
    from: /^(smooth |crunchy |creamy )?peanut butter$/i,
    says: /\bpeanut butter\b/gi,
    to: 'Tahini',
    solves: ['Peanuts'],
    contains: ['Sesame', 'FODMAPs'],
    isAlike: true,
  },
  {
    from: /^(smooth |crunchy |creamy )?peanut butter$/i,
    says: /\bpeanut butter\b/gi,
    to: 'Sunflower seed butter',
    solves: ['Peanuts'],
    contains: ['FODMAPs'],
    isAlike: true,
  },
  {
    from: /^((roasted |salted |unsalted |chopped )*(peanuts?|almonds?|cashews?|cashew nuts?|walnuts?|pecans?|hazelnuts?|pistachios?|pine nuts?)|flaked almonds)$/i,
    says: /\b(peanuts?|flaked almonds|almonds?|cashews?( nuts?)?|walnuts?|pecans?|hazelnuts?|pistachios?|pine nuts?|nuts)\b/gi,
    to: 'Sunflower seeds',
    solves: ['Peanuts', 'Tree nuts', 'FODMAPs'],
    isAlike: true,
  },
  {
    from: /^(peanut|groundnut) oil$/i,
    says: /\b(peanut|groundnut) oil\b/gi,
    to: 'Sunflower oil',
    solves: ['Peanuts'],
    isAlike: true,
  },
  {
    from: /^(toasted )?sesame( seed)? oil$/i,
    says: /\b(toasted )?sesame( seed)? oil\b/gi,
    to: 'Olive oil',
    solves: ['Sesame'],
    isAlike: true,
  },
  {
    from: /^(toasted |black |white )?sesame seeds?$/i,
    says: /\b(toasted )?sesame( seeds?)?\b/gi,
    to: 'Sunflower seeds',
    solves: ['Sesame'],
    isAlike: true,
  },
  {
    from: /^(salted |unsalted )?butter$/i,
    says: /\bbutter\b/gi,
    to: 'Olive oil',
    solves: dairy,
    isAlike: true,
    notForBaking: true,
  },
  {
    from: /^(whole |semi-skimmed |skimmed )?milk$/i,
    says: /\bmilk\b/gi,
    to: 'Rice milk',
    solves: dairy,
    contains: ['FODMAPs'],
    isAlike: true,
  },
  {
    from: /^(heavy |double |single |whipping |heavy whipping )?cream$/i,
    says: /\b(heavy |double |single |whipping )?cream\b/gi,
    to: 'Coconut cream',
    solves: dairy,
    contains: ['FODMAPs'],
    isAlike: true,
    notForBaking: true,
  },
  {
    from: /^(plain |all[- ]purpose )?flour$/i,
    says: /\b(plain |all[- ]purpose )?flour\b/gi,
    to: 'Rice flour',
    solves: gluten,
    isAlike: true,
    notForBaking: true,
  },
  {
    from: /^(spaghetti|linguine|(egg |udon |ramen )?noodles|vermicelli)$/i,
    says: /\b(spaghetti|linguine|pasta|(egg |udon |ramen )?noodles|vermicelli)\b/gi,
    to: 'Rice noodles',
    solves: [...gluten, 'Eggs'],
    note: 'Cook them for the time on the packet.',
  },
  {
    from: /^couscous$/i,
    says: /\bcouscous\b/gi,
    to: 'Quinoa',
    solves: gluten,
    note: 'Cook it for the time on the packet.',
  },
  {
    from: /^honey$/i,
    says: /\bhoney\b/gi,
    to: 'Maple syrup',
    solves: ['FODMAPs'],
    isAlike: true,
  },
];

const lower = (text: string) => text[0].toLowerCase() + text.slice(1);
const capitalize = (text: string) => text[0].toUpperCase() + text.slice(1);

/** The allergens someone can't have, with the ones that come with their diet. */
const getAvoided = ({ diets, neverInclude }: Needs) => [
  ...new Set([
    ...neverInclude,
    ...(diets.includes('Gluten free') ? ['Gluten'] : []),
    ...(diets.includes('Dairy free') ? ['Milk'] : []),
  ]),
];

/** Such as "you and Maya". */
export const joinPeople = (names: string[]) => {
  const list = names.map((name) => (name === 'You' ? 'you' : name));
  return list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} and ${list.at(-1)}`;
};

/** Such as "Gluten free for" or "peanut allergy". */
function getReason({ diets, neverInclude }: Eater, hits: string[]) {
  if (diets.includes('Gluten free') && hits.includes('Gluten')) return 'Gluten free for';
  if (hits.includes('Milk') && !neverInclude.includes('Milk')) return 'Dairy free for';
  const allergies = hits.filter((item) => !['Gluten', 'Lactose', 'FODMAPs'].includes(item));
  if (allergies.length > 0) return `${joinNames(allergies.map(toAllergyName))} allergy`;
  if (hits.includes('Gluten')) return 'Gluten free for';
  if (hits.includes('Lactose')) return 'Lactose free for';
  return 'Low FODMAP swap for';
}

function explain(name: string, rule: Rule, eaters: Eater[]) {
  const reasons = new Map<string, string[]>();
  for (const eater of eaters) {
    const hits = getAvoided(eater).filter((item) => matchesAllergen(name, item));
    if (hits.length === 0) continue;
    const reason = getReason(eater, hits);
    reasons.set(reason, [...(reasons.get(reason) ?? []), eater.name]);
  }
  const parts = [...reasons].map(([reason, names]) => {
    if (reason.endsWith('for')) return `${reason} ${joinPeople(names)}`;
    const owners = names.map((name) => (name === 'You' ? 'your' : toPossessive(name)));
    return `For ${joinPeople(owners)} ${reason}`;
  });
  return `${parts.join('. ')}${rule.isPure ? '' : '. Check the label'}`;
}

/**
 * Changes a recipe so everyone can eat it. Undefined when that takes something that can't be
 * checked, such as an allergen that no ingredient explains, or a diet that needs another dish.
 */
export function adaptForEveryone(recipe: Recipe, eaters: Eater[]) {
  const avoided = [...new Set(eaters.flatMap(getAvoided))];
  const hitsOf = (name: string) => avoided.filter((item) => matchesAllergen(name, item));
  const shoppable = getShoppable(recipe);

  const picked = new Map<RecipeIngredient, Rule>();
  for (const item of shoppable) {
    const hits = hitsOf(item.name);
    if (hits.length === 0) continue;
    const rule = rules.find(
      ({ from, to, solves, contains = [], notForBaking }) =>
        from.test(item.name.trim()) &&
        hits.every((hit) => solves.includes(hit)) &&
        !contains.some((other) => avoided.includes(other)) &&
        hitsOf(to).length === 0 &&
        !(notForBaking && recipe.course === 'Dessert')
    );
    if (!rule) return undefined;
    picked.set(item, rule);
  }

  // The recipe says it has something, but no ingredient shows where it is.
  const isExplained = (allergen: string) =>
    shoppable.some(({ name }) => matchesAllergen(name, allergen));
  if (avoided.some((item) => recipe.contains.includes(item) && !isExplained(item))) {
    return undefined;
  }

  const swapped = [...picked];
  const findSwap = (name: string) =>
    swapped.find(([item]) => item.name.toLowerCase() === name.toLowerCase())?.[1];
  const replace = (item: RecipeIngredient): RecipeIngredient => {
    const rule = picked.get(item);
    if (!rule) return item;
    // Bought with the other groceries, because few people have these at home.
    const amount = rule.amount ?? item.amount;
    return { id: item.id, name: rule.to, amount, aisle: 'Grains and cans' };
  };

  const steps: RecipeStep[] = [];
  for (const step of recipe.steps) {
    const text = [step.title, step.detail, step.duration, step.tip?.title, step.tip?.body, step.timer?.name, step.timer?.note]
      .filter(Boolean)
      .join('. ');
    const rest = swapped.reduce((left, [, { says }]) => left.replace(says, ' '), text);
    if (avoided.some((item) => mentionsAllergen(rest, item))) return undefined;

    const used = swapped.filter(
      ([item, { says }]) =>
        text.search(says) >= 0 || step.ingredients.some((row) => row.name === item.name)
    );
    const alike = used.filter(([, rule]) => rule.isAlike);
    const rename = (value: string) =>
      alike.reduce(
        (left, [, { says, to }]) =>
          left.replace(says, (found) => (/^[A-Z]/.test(found) ? to : lower(to))),
        value
      );
    const notes = used
      .filter(([, rule]) => !rule.isAlike)
      .map(([item, { to, note }]) => `Use ${lower(to)}, not ${lower(item.name)}.${note ? ` ${note}` : ''}`);
    steps.push({
      ...step,
      title: capitalize(rename(step.title)),
      detail: [...new Set(notes), rename(step.detail)].join(' '),
      tip: step.tip && { title: rename(step.tip.title), body: rename(step.tip.body) },
      ingredients: step.ingredients.map((row) => {
        const rule = findSwap(row.name);
        return rule ? { name: rule.to, amount: rule.amount ?? row.amount } : row;
      }),
    });
  }

  const ingredients = [
    ...recipe.ingredients.map(replace),
    ...recipe.seasonings.filter((item) => picked.has(item)).map(replace),
  ];
  const seasonings = recipe.seasonings.filter((item) => !picked.has(item));
  const added = swapped.flatMap(([, { contains = [] }]) => contains);
  const names = [...ingredients, ...seasonings].map(({ name }) => name);
  const contains = [...new Set([...recipe.contains, ...added])].filter(
    (item) =>
      added.includes(item) ||
      !isExplained(item) ||
      names.some((name) => matchesAllergen(name, item))
  );
  const isGlutenFree = recipe.contains.includes('Gluten') && !contains.includes('Gluten');
  const isDairyFree = recipe.contains.includes('Milk') && !contains.includes('Milk');
  const adapted: Recipe = {
    ...recipe,
    ingredients,
    seasonings,
    steps,
    contains,
    diets: [
      ...new Set([
        ...recipe.diets,
        ...(isGlutenFree ? ['Gluten free'] : []),
        ...(isDairyFree ? ['Dairy free'] : []),
      ]),
    ],
  };

  // Nobody checked the diet of recipes that people add themselves, so a diet can't be promised.
  if (!eaters.every((eater) => fitsNeeds(adapted, eater))) return undefined;

  const swaps: EveryoneSwap[] = swapped.map(([item, rule]) => ({
    from: item.name,
    to: rule.to,
    reason: explain(item.name, rule, eaters),
  }));
  return { recipe: adapted, swaps };
}

const suffix = '~everyone';

/** The changed version of a recipe has its own id, so it can be planned next to the usual one. */
export const toEveryoneId = (id: string) => `${id}${suffix}`;
export const fromEveryoneId = (id: string) =>
  id.endsWith(suffix) ? id.slice(0, -suffix.length) : undefined;

/** Why a recipe does not work for the others, such as "It has milk, which Maya avoids." */
export function describeMisfit(recipe: Recipe, eaters: Eater[]) {
  const lines = eaters.flatMap((eater) => {
    const hits = getAvoided(eater).filter(
      (item) =>
        recipe.contains.includes(item) ||
        getShoppable(recipe).some(({ name }) => matchesAllergen(name, item))
    );
    if (hits.length > 0) return `It has ${joinNames(hits)}, which ${eater.name === 'You' ? 'you avoid' : `${eater.name} avoids`}.`;
    if (!recipe.isOwn && !fitsNeeds(recipe, eater)) {
      return `It doesn’t fit ${eater.name === 'You' ? 'your' : toPossessive(eater.name)} diet: ${joinNames(eater.diets)}.`;
    }
    return [];
  });
  return lines.join(' ');
}

import { allergens } from '@/constants/allergens';

import { joinNames } from './allergens';
import type { OnboardingAnswers } from './onboarding-answers';
import { createStore } from './store';
import type { MealType } from './week';

export type Needs = Pick<OnboardingAnswers, 'diets' | 'neverInclude'>;

/** Someone else who eats along. */
export type Person = Needs & { id: string; name: string };

/** Everything the planner has to know about the people at the table. */
export type Household = {
  people: Person[];
  /** Meals where everyone picks their own, such as "Breakfast". The rest is cooked for all. */
  ownMeals: string[];
};

export const justYou: Household = { people: [], ownMeals: [] };

export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];
export type Items = Record<string, Json>;

type HouseholdState = Household & {
  /** How the others see you. Asked with the first invite. */
  myName: string;
  /** Set while the plan is shared with other accounts. */
  shared: {
    id: string;
    role: 'owner' | 'edit' | 'view';
    userId: string;
    /** The accounts in the household, with your own. */
    members: string[];
  } | null;
  /** What the server had after the last sync. Anything that differs was changed on this phone. */
  synced: Items;
  /** Votes, news and recipes that only exist on a shared plan. */
  extras: Items;
};

const emptyHousehold: HouseholdState = {
  people: [],
  // The first question promises everyone a serving of every meal, so all meals start out shared.
  ownMeals: [],
  myName: '',
  shared: null,
  synced: {},
  extras: {},
};

export const household = createStore<HouseholdState>(emptyHousehold, 'household');

export const resetHousehold = () => household.set(emptyHousehold);

/** The meals that can be cooked together or apart. Snacks and desserts are for everyone. */
export const sharableMeals = ['Breakfast', 'Lunch', 'Dinner'] as const;

export const isShared = ({ ownMeals }: Household, type: string) => !ownMeals.includes(type);

/** Someone who was invited to look, but not to change things. */
export const isViewer = () => household.get().shared?.role === 'view';

const merge = (lists: string[][]) => [...new Set(lists.flat())];

/** What a meal has to fit: only you, or everyone when it is cooked for the whole household. */
export function getMealNeeds(
  answers: OnboardingAnswers,
  home: Household,
  type: MealType
): OnboardingAnswers {
  if (home.people.length === 0 || !isShared(home, type)) return answers;
  return {
    ...answers,
    diets: merge([answers.diets, ...home.people.map((person) => person.diets)]),
    neverInclude: merge([
      answers.neverInclude,
      ...home.people.map((person) => person.neverInclude),
    ]),
  };
}

export function savePerson(person: Person) {
  const { people } = household.get();
  household.set({
    people: people.some(({ id }) => id === person.id)
      ? people.map((other) => (other.id === person.id ? person : other))
      : [...people, person],
  });
}

export const removePerson = (id: string) =>
  household.set({ people: household.get().people.filter((person) => person.id !== id) });

export function setOwnMeal(type: string, isOwn: boolean) {
  const others = household.get().ownMeals.filter((other) => other !== type);
  household.set({ ownMeals: isOwn ? [...others, type] : others });
}

const singular: Record<string, string> = {
  Eggs: 'egg',
  'Tree nuts': 'tree nut',
  Peanuts: 'peanut',
};

/** Such as "peanut" in "peanut allergy". */
export const toAllergyName = (allergen: string) => singular[allergen] ?? allergen.toLowerCase();

/** Such as "Gluten free, low FODMAP" or "Peanut allergy". */
export function describeNeeds({ diets, neverInclude }: Needs) {
  const allergies = neverInclude.filter((item) => allergens.includes(item));
  const others = neverInclude.filter((item) => !allergies.includes(item) && item !== 'FODMAPs');
  const parts = [
    ...diets.map((diet) => diet.toLowerCase()),
    ...(neverInclude.includes('FODMAPs') ? ['low FODMAP'] : []),
    ...(allergies.length > 0
      ? [
          `${joinNames(allergies.map(toAllergyName))} ${allergies.length === 1 ? 'allergy' : 'allergies'}`,
        ]
      : []),
    ...(others.length > 0 ? [`no ${joinNames(others, 'or')}`] : []),
  ];
  const text = parts.join(', ');
  return text ? text[0].toUpperCase() + text.slice(1) : 'No restrictions';
}

export const toPossessive = (name: string) => `${name}’s`;

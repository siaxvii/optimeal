import { router, useLocalSearchParams, type Href } from 'expo-router';
import { createContext, use, useState, type ReactNode } from 'react';

export type OnboardingAnswers = {
  household: 'solo' | 'partner' | 'family' | 'varies';
  /** Only used when the household is a family. */
  familyServings: string;
  kids: string;
  /** Empty means no restrictions. */
  diets: string[];
  /** Allergens and intolerances. Recipes with these are never shown. */
  neverInclude: string[];
  /** Ingredients to leave out when possible. */
  avoid: string[];
  weeknightTime: string;
  skill: string;
  equipment: string[];
  cuisines: string[];
  nutrition: 'balanced' | 'targets' | 'protein';
  /** Digits only. Only used when nutrition is "targets". */
  targets: { calories: string; protein: string; carbs: string; fat: string };
  /** A setting is undefined until it is changed, and follows the phone until then. */
  comfort: {
    largerText?: boolean;
    higherContrast?: boolean;
    reduceMotion?: boolean;
    readAloud?: boolean;
    hideCalories?: boolean;
  };
  units: string;
};

// Allergies, dislikes and cuisines start empty, so nobody gets an answer they did not give.
const initialAnswers: OnboardingAnswers = {
  household: 'partner',
  familyServings: '4',
  kids: 'No',
  diets: [],
  neverInclude: [],
  avoid: [],
  weeknightTime: '30 min',
  skill: 'Comfortable',
  equipment: ['Stovetop', 'Oven', 'Microwave'],
  cuisines: [],
  nutrition: 'balanced',
  targets: { calories: '', protein: '', carbs: '', fat: '' },
  comfort: {},
  units: 'US',
};

type OnboardingContextValue = {
  answers: OnboardingAnswers;
  update: (changes: Partial<OnboardingAnswers>) => void;
};

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

// TODO: Save the answers on the device or account. For now they last until the app closes.
export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [answers, setAnswers] = useState(initialAnswers);
  const update = (changes: Partial<OnboardingAnswers>) =>
    setAnswers((current) => ({ ...current, ...changes }));

  return <OnboardingContext value={{ answers, update }}>{children}</OnboardingContext>;
}

export function useOnboarding() {
  const value = use(OnboardingContext);
  if (!value) throw new Error('useOnboarding must be used inside OnboardingProvider');
  return value;
}

/** Goes to the next screen, or back to the review when the screen was opened from there. */
export function useOnboardingNext(next: Href) {
  const { edit } = useLocalSearchParams<{ edit?: string }>();

  return () => {
    if (edit) router.dismissTo('/onboarding/review');
    else router.push(next);
  };
}

/** Adds the item, or removes it when it is already in the list. */
export function toggle(list: string[], item: string) {
  return list.includes(item) ? list.filter((other) => other !== item) : [...list, item];
}

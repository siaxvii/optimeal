import { useSyncExternalStore } from 'react';
import { AppState } from 'react-native';

import { useHousehold } from '@/hooks/use-household';
import { useOnboarding } from '@/hooks/use-onboarding';
import { useFindRecipe } from '@/hooks/use-recipe';
import type { OnboardingAnswers } from '@/lib/onboarding-answers';
import { planner } from '@/lib/planner';
import { getToday, getWeekDates, resolveWeek } from '@/lib/week';

function subscribeToDay(listener: () => void) {
  const timer = setInterval(listener, 60_000);
  const appState = AppState.addEventListener('change', listener);
  return () => {
    clearInterval(timer);
    appState.remove();
  };
}

// The server does not know the time zone, so the first page uses UTC and then corrects itself.
const getServerToday = () => new Date().toISOString().slice(0, 10);

/** Today, such as "2026-12-23". Moves on to the next day by itself. */
export const useToday = () => useSyncExternalStore(subscribeToDay, getToday, getServerToday);

/** The planned meals and dates of this week. */
export function useWeek() {
  const today = useToday();
  const { answers } = useOnboarding();
  const { weeks, holiday } = planner.useValue();
  const { people, ownMeals } = useHousehold();
  const find = useFindRecipe();

  const dates = getWeekDates(today);
  const key = dates.days[0].key;
  const planned = weeks[key];
  const plan = resolveWeek(planned?.meals ?? {}, {
    answers,
    home: { people, ownMeals },
    find,
    holiday,
    dates: dates.days.map((day) => day.key),
  });
  return { ...dates, today, key, plan, planned, locked: planned?.locked ?? [], holiday };
}

export const defaultTargets = { calories: 1900, protein: 130, carbs: 190, fat: 60 };

/** Whether to show calories and macros, and the daily goals. */
export function getNutritionView({ nutrition, comfort, targets }: OnboardingAnswers) {
  const goal = (key: keyof typeof defaultTargets) =>
    (nutrition === 'targets' && Number.parseInt(targets[key], 10)) || defaultTargets[key];

  return {
    // "Balanced" promises no numbers, unless the setting was changed afterwards.
    showNumbers: !(comfort.hideCalories ?? nutrition === 'balanced'),
    goals: {
      calories: goal('calories'),
      protein: goal('protein'),
      carbs: goal('carbs'),
      fat: goal('fat'),
    },
  };
}

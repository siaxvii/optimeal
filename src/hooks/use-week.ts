import { useSyncExternalStore } from 'react';
import { AppState } from 'react-native';

import { useOnboarding } from '@/hooks/use-onboarding';
import type { OnboardingAnswers } from '@/lib/onboarding-answers';
import { buildWeek, getToday, getWeekDates } from '@/lib/week';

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

/** The planned meals and dates of this week. Moves on to the next day by itself. */
export function useWeek() {
  const today = useSyncExternalStore(subscribeToDay, getToday, getServerToday);
  const { answers } = useOnboarding();
  const dates = getWeekDates(today);
  return { plan: buildWeek(answers), key: dates.days[0].key, ...dates };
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

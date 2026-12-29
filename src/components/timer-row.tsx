import { useEffect, useState } from 'react';

import { ListRow } from '@/components/ui/list-row';
import {
  cooking,
  formatTime,
  getTimeLeft,
  getTimerKey,
  pauseTimer,
  resumeTimer,
  startTimer,
  type Timer,
} from '@/lib/cooking';
import type { RecipeStep } from '@/lib/recipe';

type TimerRowProps = {
  recipeId: string;
  /** The current step, starting at 1. */
  number: number;
  timer?: RecipeStep['timer'];
};

/** The timer of this step, with the ones that still run from earlier steps. */
export function TimerRow({ recipeId, number, timer }: TimerRowProps) {
  const { timers } = cooking.useValue();
  const [now, setNow] = useState(() => Date.now());

  const key = getTimerKey(recipeId, number);
  const own = timers[key];
  const others = Object.entries(timers).filter(
    ([otherKey, { endsAt }]) =>
      otherKey !== key && otherKey.startsWith(`${recipeId}/`) && endsAt !== undefined
  );
  const isRunning = Object.values(timers).some((item) => item.endsAt !== undefined);

  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(interval);
  }, [isRunning]);

  // A timer that just started can be a moment ahead of the last tick.
  const getLeft = (item: Timer) => getTimeLeft(item, now);
  const describe = (item: Timer) =>
    getLeft(item) > 0 ? `${item.name} ${formatTime(getLeft(item))} left` : `${item.name} is ready`;

  if (!timer) {
    return others.map(([otherKey, item]) => (
      <ListRow
        key={otherKey}
        padding={padding}
        title={getLeft(item) > 0 ? formatTime(getLeft(item)) : 'Time’s up'}
        detail={item.name}
      />
    ));
  }

  const full = timer.minutes * 60_000;
  const left = own ? Math.min(getLeft(own), full) : full;
  const isDone = own !== undefined && left === 0;
  const running = others.map(([, item]) => describe(item)).join('. ');
  const label = timer.note ?? timer.name;

  let action = { label: 'Start timer', onPress: () => startTimer(key, timer) };
  if (isDone) action = { label: 'Start again', onPress: () => startTimer(key, timer) };
  else if (own?.endsAt) action = { label: 'Pause', onPress: () => pauseTimer(key) };
  else if (own) action = { label: 'Resume', onPress: () => resumeTimer(key) };

  const handlePress = () => {
    setNow(Date.now());
    action.onPress();
  };

  return (
    <ListRow
      padding={padding}
      title={isDone ? 'Time’s up' : formatTime(left)}
      detail={running ? `${label}. ${running}` : label}
      action={action.label}
      onPress={handlePress}
    />
  );
}

const padding = { paddingVertical: 12, paddingHorizontal: 16 };

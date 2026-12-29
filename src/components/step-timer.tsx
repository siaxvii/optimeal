import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { TimerDial } from '@/components/ui/timer-dial';
import { useTheme } from '@/hooks/use-theme';
import {
  addMinute,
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

type StepTimerProps = {
  recipeId: string;
  /** The current step, starting at 1. */
  number: number;
  step: RecipeStep;
};

const tick = 250;

/** A timer from an earlier step that still counts. Its background fills up as time passes. */
function OtherTimer({ timer, left }: { timer: Timer; left: number }) {
  const theme = useTheme();
  const isDone = left === 0;

  return (
    <View style={[styles.other, { backgroundColor: theme.bgSurface, borderColor: theme.lineSubtle }]}>
      <View
        style={[
          styles.otherFill,
          { width: `${(1 - left / timer.total) * 100}%`, backgroundColor: theme.bgMint },
        ]}
      />
      <ThemedText type="labelM" themeColor="textInk" style={styles.otherName}>
        {timer.name}
      </ThemedText>
      <ThemedText type="labelM" themeColor="textAccent" style={styles.otherTime}>
        {isDone ? 'Ready' : formatTime(left)}
      </ThemedText>
    </View>
  );
}

/** The timer of this step, with the ones that still run from other steps. */
export function StepTimer({ recipeId, number, step }: StepTimerProps) {
  const theme = useTheme();
  const { timers } = cooking.useValue();
  const [now, setNow] = useState(() => Date.now());

  const { timer } = step;
  const key = getTimerKey(recipeId, number);
  const own = timers[key];
  const others = Object.entries(timers).filter(
    ([otherKey, { endsAt }]) =>
      otherKey !== key && otherKey.startsWith(`${recipeId}/`) && endsAt !== undefined
  );
  const isCounting = Object.values(timers).some((item) => item.endsAt !== undefined);

  useEffect(() => {
    if (!isCounting) return;
    const interval = setInterval(() => setNow(Date.now()), tick);
    return () => clearInterval(interval);
  }, [isCounting]);

  const full = (timer?.minutes ?? 0) * 60_000;
  const total = own?.total ?? full;
  // A timer that just started can be a moment ahead of the last tick.
  const left = own ? Math.min(getTimeLeft(own, now), total) : full;
  const state = !own ? 'ready' : left === 0 ? 'done' : own.endsAt ? 'running' : 'paused';

  // Not when coming back to a step that was done a while ago.
  const justEnded = state === 'done' && now - (own?.endsAt ?? 0) < tick * 4;
  useEffect(() => {
    if (!justEnded) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }, [justEnded]);

  const press = (action: () => void) => () => {
    setNow(Date.now());
    action();
  };
  const actions = timer && {
    ready: { label: 'Start timer', run: () => startTimer(key, timer) },
    running: { label: 'Pause', run: () => pauseTimer(key) },
    paused: { label: 'Resume', run: () => resumeTimer(key) },
    done: { label: 'Start again', run: () => startTimer(key, timer) },
  };
  // Timers from the library are named after their step, and that is on the screen already.
  const label = timer?.note ?? (timer?.name === step.title ? undefined : timer?.name);

  return (
    <>
      {actions && (
        <View style={styles.timer}>
          <TimerDial
            time={formatTime(left)}
            label={label}
            progress={total > 0 ? 1 - left / total : 0}
            state={state}
          />
          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              onPress={press(actions[state].run)}
              style={({ pressed }) => [
                styles.button,
                { backgroundColor: theme.brandPine },
                pressed && styles.pressed,
              ]}>
              <ThemedText type="labelL" themeColor="textOnDark">
                {actions[state].label}
              </ThemedText>
            </Pressable>
            {own && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Add a minute"
                onPress={press(() => addMinute(key))}
                style={({ pressed }) => [
                  styles.button,
                  { backgroundColor: theme.bgMint },
                  pressed && styles.pressed,
                ]}>
                <ThemedText type="labelL" themeColor="textHeading">
                  +1 min
                </ThemedText>
              </Pressable>
            )}
          </View>
        </View>
      )}
      {others.map(([otherKey, item]) => (
        <OtherTimer key={otherKey} timer={item} left={getTimeLeft(item, now)} />
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  timer: {
    alignItems: 'center',
    gap: 16,
    paddingVertical: 12,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  button: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 22,
    borderRadius: 22,
  },
  other: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderRadius: 22,
    overflow: 'hidden',
  },
  otherFill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
  },
  otherName: {
    flex: 1,
  },
  otherTime: {
    fontVariant: ['tabular-nums'],
  },
  pressed: {
    opacity: 0.7,
  },
});

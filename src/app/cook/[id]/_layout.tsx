import { Stack } from 'expo-router';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect } from 'react';
import { Vibration } from 'react-native';

import { cooking } from '@/lib/cooking';
import { showNotice } from '@/lib/notice';

const keepAwakeTag = 'cooking';

/** Tells the cook when a timer ends, on whichever step they are. */
function useTimerAlerts() {
  const { timers } = cooking.useValue();

  useEffect(() => {
    const alerts = Object.values(timers).flatMap(({ endsAt, name }) => {
      const wait = (endsAt ?? 0) - Date.now();
      if (wait <= 0) return [];
      return setTimeout(() => {
        Vibration.vibrate([0, 400, 200, 400]);
        showNotice(`Time’s up: ${name.toLowerCase()}`);
      }, wait);
    });
    return () => alerts.forEach(clearTimeout);
  }, [timers]);
}

export default function CookLayout() {
  useTimerAlerts();

  // The screen stays on, so nobody has to unlock the phone with wet hands.
  useEffect(() => {
    // Some browsers do not allow this. Cooking works without it.
    activateKeepAwakeAsync(keepAwakeTag).catch(() => {});
    return () => {
      deactivateKeepAwake(keepAwakeTag).catch(() => {});
    };
  }, []);

  return <Stack screenOptions={{ headerShown: false }} />;
}

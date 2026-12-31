import { router, useLocalSearchParams, type Href } from 'expo-router';
import { useEffect, useSyncExternalStore } from 'react';
import { AppState } from 'react-native';

import {
  getAnswers,
  getInitialAnswers,
  subscribe,
  syncAnswers,
  updateAnswers,
} from '@/lib/onboarding-answers';
import { startHouseholdSync, syncHousehold } from '@/lib/household-sync';
import { supabase } from '@/lib/supabase';

/** The onboarding answers. Every change is saved on the device. */
export function useOnboarding() {
  const answers = useSyncExternalStore(subscribe, getAnswers, getInitialAnswers);
  return { answers, update: updateAnswers };
}

/**
 * Syncs the answers and the household when the app opens, comes back, or someone signs in. Use once,
 * at the root.
 */
export function useAccountSync() {
  useEffect(() => startHouseholdSync(), []);

  useEffect(() => {
    // The food needs of this account go first, because the household counts on them.
    const syncAll = () => syncAnswers().then(syncHousehold);
    const { data } = supabase.auth.onAuthStateChange((event) => {
      // Supabase must finish handling the event before it can be called again.
      if (event === 'INITIAL_SESSION' || event === 'SIGNED_IN') setTimeout(syncAll, 0);
    });
    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') void syncAll();
    });
    return () => {
      data.subscription.unsubscribe();
      appState.remove();
    };
  }, []);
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

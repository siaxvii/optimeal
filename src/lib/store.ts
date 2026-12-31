import './local-storage';

import { useSyncExternalStore } from 'react';

// The web version also renders on a server, which has nothing saved.
const canStore = typeof window !== 'undefined';

/**
 * Shared state that any screen can read and change. Give it a key to keep it on the device after
 * the app closes. Nothing here is saved to the account.
 */
export function createStore<T extends object>(initial: T, key?: string) {
  const load = (): T => {
    if (!key || !canStore) return initial;
    try {
      // Fills in fields that were added after the state was saved.
      return { ...initial, ...JSON.parse(localStorage.getItem(key) ?? '{}') };
    } catch {
      return initial;
    }
  };

  let state = load();
  const listeners = new Set<() => void>();
  const get = () => state;
  const getInitial = () => initial;

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };

  const set = (changes: Partial<T>) => {
    state = { ...state, ...changes };
    if (key && canStore) {
      try {
        localStorage.setItem(key, JSON.stringify(state));
      } catch (error) {
        console.warn(`Could not save ${key} on this device`, error);
      }
    }
    listeners.forEach((listener) => listener());
  };

  // The name has to be more than "use", or the React Compiler does not treat it as a hook.
  const useValue = () => useSyncExternalStore(subscribe, get, getInitial);

  return { get, set, subscribe, useValue };
}

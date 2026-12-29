import { Appearance, Platform } from 'react-native';

import { createStore } from '@/lib/store';

/** "system" follows the phone. */
export type ColorMode = 'light' | 'dark' | 'system';

export const appearance = createStore<{ mode: ColorMode }>({ mode: 'light' }, 'appearance');

/** Makes the keyboard, alerts and other parts from the phone match the app. */
function applyToSystem(mode: ColorMode) {
  // Browsers can't change this for one page.
  if (Platform.OS === 'web') return;
  Appearance.setColorScheme(mode === 'system' ? 'unspecified' : mode);
}

applyToSystem(appearance.get().mode);

export function setColorMode(mode: ColorMode) {
  appearance.set({ mode });
  applyToSystem(mode);
}

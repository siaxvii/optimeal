import { useSyncExternalStore } from 'react';
import { Appearance } from 'react-native';

import { ColorMode } from '@/constants/theme';

function subscribe(onStoreChange: () => void) {
  const subscription = Appearance.addChangeListener(onStoreChange);
  return () => subscription.remove();
}

export function useColorScheme() {
  // Match the server's fallback during hydration before reading the browser's color scheme.
  const systemScheme = useSyncExternalStore(
    subscribe,
    Appearance.getColorScheme,
    () => 'light' as const
  );
  return ColorMode === 'system' ? systemScheme : ColorMode;
}

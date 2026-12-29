import { AccessibilityInfo } from 'react-native';

import { createStore } from './store';

export const notice = createStore<{ text: string; id: number }>({ text: '', id: 0 });

/** Shows a short message at the bottom of the screen for a few seconds. */
export function showNotice(text: string) {
  notice.set({ text, id: notice.get().id + 1 });
  AccessibilityInfo.announceForAccessibility(text);
}

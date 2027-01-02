import { router, type Href } from 'expo-router';

import { createStore } from './store';

export const shoppingTabs = ['To buy', 'At home'] as const;
/** Which half of the Shopping tab is open, so other screens can lead to the right one. */
export const shoppingTab = createStore<{ tab: (typeof shoppingTabs)[number] }>({ tab: 'To buy' });

/** Goes back, or to the fallback when the screen was opened from a link. */
export function goBack(fallback: Href) {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}

/** Closes everything and shows the shopping list. */
export function openShopping() {
  shoppingTab.set({ tab: 'To buy' });
  if (router.canDismiss()) router.dismissAll();
  router.replace('/shopping');
}

/** Shows the shopping list, and keeps the screen it came from. */
export function showShopping() {
  shoppingTab.set({ tab: 'To buy' });
  router.navigate('/shopping');
}

/** Closes everything and shows what is at home. */
export function openPantry() {
  shoppingTab.set({ tab: 'At home' });
  if (router.canDismiss()) router.dismissAll();
  router.replace('/shopping');
}

/** Closes everything and shows the week. */
export function openWeek() {
  if (router.canDismiss()) router.dismissAll();
  router.replace('/week');
}

/** Where to go after signing in from an invite. Anything else in the link is ignored. */
export const getReturnPath = (next: string, code?: string): Href =>
  next === 'join'
    ? { pathname: '/household/join', params: { code } }
    : '/household/invite';

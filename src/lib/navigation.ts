import { router, type Href } from 'expo-router';

/** Goes back, or to the fallback when the screen was opened from a link. */
export function goBack(fallback: Href) {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}

/** Closes everything and shows the shopping list. */
export function openShopping() {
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

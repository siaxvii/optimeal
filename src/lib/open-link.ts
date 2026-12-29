import { Linking } from 'react-native';

import { showNotice } from './notice';

/** Opens a website, or the app that belongs to it. */
export const openLink = (url: string) =>
  Linking.openURL(url).catch(() => showNotice('We couldn’t open that link.'));

/** Searches in the maps app. It uses the location there when no place is given. */
export const openMaps = (search: string) =>
  openLink(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(search)}`);

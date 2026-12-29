import * as Clipboard from 'expo-clipboard';
import { Platform, Share } from 'react-native';

import { showNotice } from './notice';

export const copyList = (text: string) => Clipboard.setStringAsync(text).catch(() => false);

/** Opens the share menu. Browsers without one get the list on the clipboard. */
export async function shareList(text: string) {
  if (Platform.OS === 'web' && !('share' in navigator)) {
    const copied = await copyList(text);
    showNotice(copied ? 'List copied. Paste it in a message.' : 'We couldn’t copy the list.');
    return;
  }
  try {
    await Share.share({ message: text });
  } catch {
    // The share menu was closed.
  }
}

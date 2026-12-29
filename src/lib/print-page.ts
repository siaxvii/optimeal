import * as Print from 'expo-print';

/** Opens the print window of the phone. */
export async function printPage(html: string) {
  try {
    await Print.printAsync({ html });
  } catch {
    // iOS also ends up here when the print window is closed without printing.
  }
}

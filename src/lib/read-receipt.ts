import { requireOptionalNativeModule } from 'expo';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

import {
  getSampleReceipt,
  joinPieces,
  parseReceiptText,
  type ReceiptText,
  type TextPiece,
} from './receipt';

/** Our own module in modules/receipt-text. Expo Go and browsers don't have it. */
const reader = requireOptionalNativeModule<{
  readLines(uri: string): Promise<TextPiece[]>;
}>('ReceiptText');

/** Tall enough to read small print on a long receipt. */
const photoHeight = 3200;

/** Why a receipt could not be read. */
export type ReadProblem = 'unclear' | 'unavailable';
export type ReadResult =
  | { receipt: ReceiptText; isSample?: boolean }
  | { problem: ReadProblem };

/** Reads a photo of a receipt on the phone. The photo is not sent or kept anywhere. */
export async function readReceipt(uri: string): Promise<ReadResult> {
  if (!reader) {
    // The rest of the steps can still be tried with a made-up receipt.
    if (!__DEV__) return { problem: 'unavailable' };
    // Long enough to see what reading looks like.
    await new Promise((resolve) => setTimeout(resolve, 1600));
    return { receipt: getSampleReceipt(), isSample: true };
  }
  try {
    // Saving it again also turns the photo the right way up.
    const image = await ImageManipulator.manipulate(uri, { maxHeight: photoHeight }).renderAsync();
    const photo = await image.saveAsync({ compress: 0.9, format: SaveFormat.JPEG });
    const receipt = parseReceiptText(joinPieces(await reader.readLines(photo.uri)));
    return receipt.lines.length > 0 ? { receipt } : { problem: 'unclear' };
  } catch (error) {
    console.warn('Could not read the receipt', error);
    return { problem: 'unclear' };
  }
}

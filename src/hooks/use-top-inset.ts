import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** The room above a screen: the status bar and a bit of space, so nothing sticks to the top. */
export const useTopInset = () => Math.max(useSafeAreaInsets().top, 16) + 16;

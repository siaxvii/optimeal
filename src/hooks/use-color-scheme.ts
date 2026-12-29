import { useColorScheme as useSystemColorScheme } from 'react-native';

import { appearance } from '@/lib/appearance';

export function useColorScheme() {
  const systemScheme = useSystemColorScheme();
  const { mode } = appearance.useValue();
  return mode === 'system' ? systemScheme : mode;
}

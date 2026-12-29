import { useColorScheme as useSystemColorScheme } from 'react-native';

import { ColorMode } from '@/constants/theme';

export function useColorScheme() {
  const systemScheme = useSystemColorScheme();
  return ColorMode === 'system' ? systemScheme : ColorMode;
}

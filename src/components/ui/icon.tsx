import { Image } from 'expo-image';

import type { ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const icons = {
  back: require('@/assets/icons/back.svg'),
  basket: require('@/assets/icons/basket.svg'),
  'book-open': require('@/assets/icons/book-open.svg'),
  bookmark: require('@/assets/icons/bookmark.svg'),
  'calendar-days': require('@/assets/icons/calendar-days.svg'),
  check: require('@/assets/icons/check.svg'),
  heart: require('@/assets/icons/heart.svg'),
  search: require('@/assets/icons/search.svg'),
  sliders: require('@/assets/icons/sliders.svg'),
  swap: require('@/assets/icons/swap.svg'),
} as const;

export type IconName = keyof typeof icons;

type IconProps = {
  name: IconName;
  size?: number;
  color?: ThemeColor;
};

export const iconNames = Object.keys(icons) as IconName[];

export function Icon({ name, size = 24, color = 'textInk' }: IconProps) {
  const theme = useTheme();

  return (
    <Image source={icons[name]} style={{ width: size, height: size }} tintColor={theme[color]} />
  );
}

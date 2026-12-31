import { Image } from 'expo-image';

import type { ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const icons = {
  back: require('@/assets/icons/back.svg'),
  basket: require('@/assets/icons/basket.svg'),
  'basket-bold': require('@/assets/icons/basket-bold.svg'),
  'book-open': require('@/assets/icons/book-open.svg'),
  'book-open-bold': require('@/assets/icons/book-open-bold.svg'),
  bookmark: require('@/assets/icons/bookmark.svg'),
  'bookmark-bold': require('@/assets/icons/bookmark-bold.svg'),
  'bookmark-filled': require('@/assets/icons/bookmark-filled.svg'),
  'calendar-days': require('@/assets/icons/calendar-days.svg'),
  'calendar-days-bold': require('@/assets/icons/calendar-days-bold.svg'),
  check: require('@/assets/icons/check.svg'),
  heart: require('@/assets/icons/heart.svg'),
  lock: require('@/assets/icons/lock.svg'),
  refrigerator: require('@/assets/icons/refrigerator.svg'),
  search: require('@/assets/icons/search.svg'),
  settings: require('@/assets/icons/settings.svg'),
  sliders: require('@/assets/icons/sliders.svg'),
  swap: require('@/assets/icons/swap.svg'),
  users: require('@/assets/icons/users.svg'),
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

import type { ComponentProps } from 'react';

import { MealRow } from './meal-row';

type WeekMealRowProps = Pick<
  ComponentProps<typeof MealRow>,
  'name' | 'photo' | 'onPress' | 'onLongPress' | 'onSwap'
> & {
  meal: string;
  detail: string;
};

/** One planned meal in the week view. */
export function WeekMealRow({ meal, detail, ...rest }: WeekMealRowProps) {
  return <MealRow slot={meal} meta={detail} swapIconSize={24} {...rest} />;
}

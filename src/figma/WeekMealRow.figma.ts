// url=https://www.figma.com/design/2mLtwYACpBE5I4modcmsFi/OptiMeal-Mobile-App?node-id=100-2673
// source=src/components/ui/week-meal-row.tsx
// component=WeekMealRow
import figma from 'figma';

const instance = figma.selectedInstance;
const meal = instance.getString('Meal');
const name = instance.getString('Name');
const detail = instance.getString('Detail');

export default {
  example: figma.code`<WeekMealRow meal="${meal}" name="${name}" detail="${detail}" photo={photo} onPress={() => {}} onSwap={() => {}} />`,
  imports: ["import { WeekMealRow } from '@/components/ui/week-meal-row'"],
  id: 'weekmealrow',
  metadata: { nestable: true },
};

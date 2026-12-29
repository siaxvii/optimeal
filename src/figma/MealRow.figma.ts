// url=https://www.figma.com/design/2mLtwYACpBE5I4modcmsFi/OptiMeal-Mobile-App?node-id=1-161
// source=src/components/ui/meal-row.tsx
// component=MealRow
import figma from 'figma';

const instance = figma.selectedInstance;
const slot = instance.getString('Slot');
const name = instance.getString('Name');
const meta = instance.getString('Meta');

export default {
  example: figma.code`<MealRow slot="${slot}" name="${name}" meta="${meta}" photo={photo} onPress={() => {}} onSwap={() => {}} />`,
  imports: ["import { MealRow } from '@/components/ui/meal-row'"],
  id: 'mealrow',
  metadata: { nestable: true },
};

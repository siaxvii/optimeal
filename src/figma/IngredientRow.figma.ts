// url=https://www.figma.com/design/2mLtwYACpBE5I4modcmsFi/OptiMeal-Mobile-App?node-id=1-191
// source=src/components/ui/ingredient-row.tsx
// component=IngredientRow
import figma from 'figma';

const instance = figma.selectedInstance;
const name = instance.getString('Name');
const amount = instance.getString('Amount');
const checked = instance.getEnum('Checked', { false: false, true: true });

export default {
  example: figma.code`<IngredientRow name="${name}" amount="${amount}" ${checked ? 'checked' : ''} onPress={() => {}} />`,
  imports: ["import { IngredientRow } from '@/components/ui/ingredient-row'"],
  id: 'ingredientrow',
  metadata: { nestable: true },
};

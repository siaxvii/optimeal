// url=https://www.figma.com/design/2mLtwYACpBE5I4modcmsFi/OptiMeal-Mobile-App?node-id=13-1353
// source=src/components/ui/shopping-row.tsx
// component=ShoppingRow
import figma from 'figma';

const instance = figma.selectedInstance;
const name = instance.getString('Name');
const amount = instance.getString('Amount');
const checked = instance.getEnum('Checked', { false: false, true: true });

export default {
  example: figma.code`<ShoppingRow name="${name}" amount="${amount}" photo={photo} ${checked ? 'checked' : ''} onPress={() => {}} />`,
  imports: ["import { ShoppingRow } from '@/components/ui/shopping-row'"],
  id: 'shoppingrow',
  metadata: { nestable: true },
};

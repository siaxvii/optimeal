// url=https://www.figma.com/design/2mLtwYACpBE5I4modcmsFi/OptiMeal-Mobile-App?node-id=1-172
// source=src/components/ui/recipe-tile.tsx
// component=RecipeTile
import figma from 'figma';

const instance = figma.selectedInstance;
const name = instance.getString('Name');
const meta = instance.getString('Meta');

export default {
  example: figma.code`<RecipeTile name="${name}" meta="${meta}" photo={photo} onPress={() => {}} />`,
  imports: ["import { RecipeTile } from '@/components/ui/recipe-tile'"],
  id: 'recipetile',
  metadata: { nestable: true },
};

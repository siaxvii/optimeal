// url=https://www.figma.com/design/2mLtwYACpBE5I4modcmsFi/OptiMeal-Mobile-App?node-id=1-160
// source=src/components/ui/tab-bar.tsx
// component=TabBar
import figma from 'figma';

const instance = figma.selectedInstance;
const active = instance.getEnum('Active', { Week: 'Week', Recipes: 'Recipes', Shopping: 'Shopping', Cookbook: 'Cookbook' });

export default {
  example: figma.code`<TabBar active="${active}" onChange={() => {}} />`,
  imports: ["import { TabBar } from '@/components/ui/tab-bar'"],
  id: 'tabbar',
  metadata: { nestable: true },
};

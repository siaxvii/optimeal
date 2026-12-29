// url=https://www.figma.com/design/2mLtwYACpBE5I4modcmsFi/OptiMeal-Mobile-App?node-id=1-176
// source=src/components/ui/macro-stat.tsx
// component=MacroStat
import figma from 'figma';

const instance = figma.selectedInstance;
const value = instance.getString('Value');
const label = instance.getString('Label');

export default {
  example: figma.code`<MacroStat value="${value}" label="${label}" progress={progress} />`,
  imports: ["import { MacroStat } from '@/components/ui/macro-stat'"],
  id: 'macrostat',
  metadata: { nestable: true },
};

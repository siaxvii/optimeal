// url=https://www.figma.com/design/2mLtwYACpBE5I4modcmsFi/OptiMeal-Mobile-App?node-id=5-310
// source=src/components/ui/toggle-row.tsx
// component=ToggleRow
import figma from 'figma';

const instance = figma.selectedInstance;
const title = instance.getString('Title');
const detail = instance.getString('Detail');
const on = instance.getEnum('On', { false: 'false', true: 'true' });

export default {
  example: figma.code`<ToggleRow title="${title}" detail="${detail}" on={${on}} onChange={() => {}} />`,
  imports: ["import { ToggleRow } from '@/components/ui/toggle-row'"],
  id: 'togglerow',
  metadata: { nestable: true },
};

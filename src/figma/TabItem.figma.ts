// url=https://www.figma.com/design/2mLtwYACpBE5I4modcmsFi/OptiMeal-Mobile-App?node-id=93-2676
// source=src/components/ui/tabs.tsx
// component=TabItem
import figma from 'figma';

const instance = figma.selectedInstance;
const label = instance.getString('Label');
const selected = instance.getEnum('Selected', { false: false, true: true });

export default {
  example: figma.code`<TabItem label="${label}" ${selected ? 'selected' : ''} onPress={() => {}} />`,
  imports: ["import { TabItem } from '@/components/ui/tabs'"],
  id: 'tabitem',
  metadata: { nestable: true },
};

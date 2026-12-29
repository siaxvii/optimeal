// url=https://www.figma.com/design/2mLtwYACpBE5I4modcmsFi/OptiMeal-Mobile-App?node-id=1-85
// source=src/components/ui/chip.tsx
// component=Chip
import figma from 'figma';

const instance = figma.selectedInstance;
const label = instance.getString('Label');
const selected = instance.getEnum('Selected', { false: false, true: true });

export default {
  example: figma.code`<Chip label="${label}" ${selected ? 'selected' : ''} onPress={() => {}} />`,
  imports: ["import { Chip } from '@/components/ui/chip'"],
  id: 'chip',
  metadata: { nestable: true },
};

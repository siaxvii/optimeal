// url=https://www.figma.com/design/2mLtwYACpBE5I4modcmsFi/OptiMeal-Mobile-App?node-id=19-2215
// source=src/components/ui/progress-bar.tsx
// component=ProgressBar
import figma from 'figma';

const instance = figma.selectedInstance;
const step = instance.getEnum('Step', { '1': '1', '2': '2', '3': '3', '4': '4', '5': '5' });
const total = instance.getEnum('Total', { '4': '4', '5': '5' });

export default {
  example: figma.code`<ProgressBar step={${step}} total={${total}} />`,
  imports: ["import { ProgressBar } from '@/components/ui/progress-bar'"],
  id: 'progressbar',
  metadata: { nestable: true },
};

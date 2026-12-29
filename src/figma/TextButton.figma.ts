// url=https://www.figma.com/design/2mLtwYACpBE5I4modcmsFi/OptiMeal-Mobile-App?node-id=19-1850
// source=src/components/ui/text-button.tsx
// component=TextButton
import figma from 'figma';

const instance = figma.selectedInstance;
const label = instance.getString('Label');

export default {
  example: figma.code`<TextButton label="${label}" onPress={() => {}} />`,
  imports: ["import { TextButton } from '@/components/ui/text-button'"],
  id: 'textbutton',
  metadata: { nestable: true },
};

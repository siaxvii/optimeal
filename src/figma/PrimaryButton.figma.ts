// url=https://www.figma.com/design/2mLtwYACpBE5I4modcmsFi/OptiMeal-Mobile-App?node-id=1-86
// source=src/components/ui/primary-button.tsx
// component=PrimaryButton
import figma from 'figma';

const instance = figma.selectedInstance;
const label = instance.getString('Label');

export default {
  example: figma.code`<PrimaryButton label="${label}" onPress={() => {}} />`,
  imports: ["import { PrimaryButton } from '@/components/ui/primary-button'"],
  id: 'primarybutton',
  metadata: { nestable: true },
};

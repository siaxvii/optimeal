// url=https://www.figma.com/design/2mLtwYACpBE5I4modcmsFi/OptiMeal-Mobile-App?node-id=19-2955
// source=src/components/ui/onboarding-header.tsx
// component=OnboardingHeader
import figma from 'figma';

const instance = figma.selectedInstance;
const step = instance.getEnum('Step', { '1': '1', '2': '2', '3': '3', '4': '4', '5': '5', '6': '6', '7': '7', '8': '8' });

export default {
  example: figma.code`<OnboardingHeader step={${step}} onBack={() => {}} />`,
  imports: ["import { OnboardingHeader } from '@/components/ui/onboarding-header'"],
  id: 'onboardingheader',
  metadata: { nestable: true },
};

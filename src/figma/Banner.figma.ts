// url=https://www.figma.com/design/2mLtwYACpBE5I4modcmsFi/OptiMeal-Mobile-App?node-id=5-322
// source=src/components/ui/banner.tsx
// component=Banner
import figma from 'figma';

const instance = figma.selectedInstance;
const title = instance.getString('Title');
const body = instance.getString('Body');

export default {
  example: figma.code`<Banner title="${title}" body="${body}" />`,
  imports: ["import { Banner } from '@/components/ui/banner'"],
  id: 'banner',
  metadata: { nestable: true },
};

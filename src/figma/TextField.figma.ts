// url=https://www.figma.com/design/2mLtwYACpBE5I4modcmsFi/OptiMeal-Mobile-App?node-id=5-321
// source=src/components/ui/text-field.tsx
// component=TextField
import figma from 'figma';

const instance = figma.selectedInstance;
const label = instance.getString('Label');
const value = instance.getString('Value');
const help = instance.getString('Help');
const searchIcon = instance.getBoolean('Search icon');
const messageProp = instance.getEnum('State', { Default: 'help', Error: 'error' });

export default {
  example: figma.code`<TextField label="${label}" value="${value}" ${messageProp}="${help}" ${searchIcon ? 'searchIcon' : ''} onChangeText={() => {}} />`,
  imports: ["import { TextField } from '@/components/ui/text-field'"],
  id: 'textfield',
  metadata: { nestable: true },
};

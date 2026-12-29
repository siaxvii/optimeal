// url=https://www.figma.com/design/2mLtwYACpBE5I4modcmsFi/OptiMeal-Mobile-App?node-id=19-1499
// source=src/components/ui/list-row.tsx
// component=ListRow
import figma from 'figma';

const instance = figma.selectedInstance;
const title = instance.getString('Title');
const detail = instance.getString('Detail');
const action = instance.getString('Action');
const showAction = instance.getBoolean('Show action');
const showPhoto = instance.getBoolean('Show photo');

export default {
  example: figma.code`<ListRow title="${title}" detail="${detail}" ${showAction ? figma.code`action="${action}"` : ''} ${showPhoto ? 'photo={photo}' : ''} onPress={() => {}} />`,
  imports: ["import { ListRow } from '@/components/ui/list-row'"],
  id: 'listrow',
  metadata: { nestable: true },
};

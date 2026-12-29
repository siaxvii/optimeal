import { ChecklistRow, type ChecklistRowProps } from './checklist-row';

export function IngredientRow(props: ChecklistRowProps) {
  return <ChecklistRow {...props} height={48} />;
}

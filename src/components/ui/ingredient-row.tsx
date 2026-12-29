import { ChecklistRow, type ChecklistRowProps } from './checklist-row';

type IngredientRowProps = ChecklistRowProps & {
  /** Makes the row a little shorter, for long lists. */
  compact?: boolean;
};

export function IngredientRow({ compact = false, ...rest }: IngredientRowProps) {
  return <ChecklistRow {...rest} height={compact ? 44 : 48} />;
}

import { router } from 'expo-router';

import { Sheet } from '@/components/sheet';
import { ThemedText } from '@/components/themed-text';
import { ListRow } from '@/components/ui/list-row';
import { TextButton } from '@/components/ui/text-button';
import { useWeek } from '@/hooks/use-week';
import { cookbook, toggleSaved } from '@/lib/cookbook';
import { showNotice } from '@/lib/notice';
import { blocksViewer, skipMeal, toggleLock } from '@/lib/planner';
import { parseMealKey } from '@/lib/week';

type MealActionsSheetProps = {
  /** Which meal this is, such as "2/Dinner". */
  mealKey: string;
  onSwap: () => void;
  onClose: () => void;
};

/** Opens when a planned meal is held down. */
export function MealActionsSheet({ mealKey, onSwap, onClose }: MealActionsSheetProps) {
  const { key: week, days, plan, locked } = useWeek();
  const { saved } = cookbook.useValue();

  const { day, type } = parseMealKey(mealKey);
  const recipe = plan[day][type];
  if (!recipe) return null;

  const label = `${days[day].weekday} ${type.toLowerCase()}`;
  const isLocked = locked.includes(mealKey);
  const isSaved = saved.includes(recipe.id);

  const handleLock = () => {
    if (blocksViewer(mealKey)) return onClose();
    toggleLock(week, mealKey);
    onClose();
    if (!isLocked) router.push('/plan/lock');
  };

  const handleSave = () => {
    toggleSaved(recipe.id);
    onClose();
    if (!isSaved) router.navigate('/cookbook');
  };

  const handleSkip = () => {
    if (blocksViewer(mealKey)) return onClose();
    skipMeal(week, mealKey);
    onClose();
    showNotice(`Skipped ${label}. Your shopping list is updated.`);
  };

  return (
    <Sheet
      visible
      gap={10}
      title={recipe.name}
      onClose={onClose}
      footer={<TextButton label="Close" onPress={onClose} />}>
      <ThemedText type="bodyM" themeColor="textMuted">
        {label}
      </ThemedText>
      <ListRow
        title={isLocked ? 'Unlock this meal' : 'Lock this meal'}
        detail={isLocked ? 'It can change if your week reshuffles' : 'Keep it if your week reshuffles'}
        onPress={handleLock}
      />
      <ListRow
        title={isSaved ? 'Remove from cookbook' : 'Save to cookbook'}
        detail={isSaved ? 'It stays in your week' : 'Find it again in your cookbook'}
        onPress={handleSave}
      />
      <ListRow
        title="Swap for something else"
        detail="See three other options"
        onPress={onSwap}
      />
      <ListRow
        title="Skip this meal"
        detail="Eating out or having leftovers"
        onPress={handleSkip}
      />
    </Sheet>
  );
}

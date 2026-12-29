import { router } from 'expo-router';

import { AllergenBanner } from '@/components/allergen-banner';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { ListRow } from '@/components/ui/list-row';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { useEditing } from '@/hooks/use-editing';
import { cookbook, parseMinutes, parseServings } from '@/lib/cookbook';
import { isWater } from '@/lib/recipe';
import { formatMinutes } from '@/lib/recipe-text';

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

export default function CheckImportScreen() {
  const editing = useEditing();
  if (!editing) return null;

  const { name, source, ingredients, seasonings, steps, photo } = editing;
  const food = ingredients.filter((item) => !isWater(item.name));
  const withoutAmount = food.filter((item) => !item.amount).length;
  const timers = steps.filter((step) => step.timer).length;
  const servings = parseServings(editing.servings);
  const minutes = parseMinutes(editing.minutes);

  const amountText = withoutAmount
    ? `${withoutAmount} ${withoutAmount === 1 ? 'needs' : 'need'} an amount`
    : 'All have an amount';

  const handleDiscard = () => {
    router.dismissTo('/add');
    cookbook.set({ editing: null });
  };

  return (
    <Screen
      contentStyle={{ gap: 10 }}
      footer={
        <>
          <PrimaryButton label="Review and edit" onPress={() => router.push('/add/basics')} />
          <TextButton label="Discard" onPress={handleDiscard} />
        </>
      }>
      <ThemedText type="displayL" themeColor="textHeading" accessibilityRole="header">
        Check the recipe
      </ThemedText>
      <ThemedText type="bodyM" themeColor="textMuted">
        {name || 'Your recipe'}
        {source ? `, from ${source.site}` : ''}
      </ThemedText>
      <ListRow
        title={plural(food.length, 'ingredient')}
        detail={food.length > 0 ? amountText : 'None found'}
        action={withoutAmount || food.length === 0 ? 'Fix' : 'Edit'}
        onPress={() => router.push('/add/ingredients')}
      />
      <ListRow
        title={plural(seasonings.length, 'seasoning')}
        detail={seasonings.map((item) => item.name).join(', ') || 'None found'}
        action="Edit"
        onPress={() => router.push('/add/ingredients')}
      />
      <ListRow
        title={plural(steps.length, 'step')}
        detail={steps.length === 0 ? 'None found' : timers ? `Timers found in ${timers}` : 'No timers found'}
        action={steps.length === 0 ? 'Fix' : 'Edit'}
        onPress={() => router.push('/add/steps')}
      />
      <ListRow
        title="Servings and time"
        detail={
          [servings && plural(servings, 'serving'), minutes && formatMinutes(minutes)]
            .filter(Boolean)
            .join(', ') || 'Not found'
        }
        action={servings && minutes ? 'Edit' : 'Fix'}
        onPress={() => router.push('/add/basics')}
      />
      <ListRow
        title="Photo"
        detail={photo ? 'Photo added' : 'Add your own after you cook it'}
        action={photo ? 'Edit' : 'Add'}
        onPress={() => router.push('/add/basics')}
      />
      <AllergenBanner
        ingredients={[...ingredients, ...seasonings].map((item) => item.name)}
        advice="Check the original and package labels."
      />
    </Screen>
  );
}

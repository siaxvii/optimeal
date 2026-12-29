import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StyleSheet } from 'react-native';

import { AddRecipeStep, showInCookbook } from '@/components/add-recipe-step';
import { ThemedText } from '@/components/themed-text';
import { Banner } from '@/components/ui/banner';
import { ListRow } from '@/components/ui/list-row';
import { useOnboarding } from '@/hooks/use-onboarding';
import { findAllergens, joinNames } from '@/lib/allergens';
import {
  cookbook,
  countIngredients,
  getFieldErrors,
  parseMinutes,
  parseServings,
  saveEditing,
  type DraftRecipe,
} from '@/lib/cookbook';
import { getPhotoUri } from '@/lib/photos';
import { formatMinutes } from '@/lib/recipe-text';

const rowPadding = { paddingVertical: 10, paddingHorizontal: 10 };

/** Such as "4 servings, 35 min. Lunch and dinner." */
function describe({ servings, minutes, mealTypes }: DraftRecipe) {
  const count = parseServings(servings);
  const time = parseMinutes(minutes);
  const numbers = [
    count && `${count} ${count === 1 ? 'serving' : 'servings'}`,
    time && formatMinutes(time),
  ].filter(Boolean);
  const meals = joinNames(mealTypes);
  return [numbers.join(', '), meals && meals[0].toUpperCase() + meals.slice(1)]
    .filter(Boolean)
    .map((part) => `${part}.`)
    .join(' ');
}

export default function ReviewScreen() {
  const { neverInclude } = useOnboarding().answers;

  const handleSave = () => {
    const { editing } = cookbook.get();
    if (!editing) return;
    const errors = getFieldErrors(editing);
    const names = [...editing.ingredients, ...editing.seasonings].map((item) => item.name);
    if (errors.name || errors.servings || findAllergens(names, neverInclude).length > 0) {
      router.push('/add/errors');
      return;
    }
    saveEditing(false);
    showInCookbook('Recipe saved on this device.');
  };

  return (
    <AddRecipeStep
      step={4}
      title="Ready to save?"
      next={{ label: 'Save recipe', onPress: handleSave }}>
      {(draft) => {
        const timers = draft.steps.filter((step) => step.timer).length;
        const steps = `${draft.steps.length} ${draft.steps.length === 1 ? 'step' : 'steps'}`;
        const timerText = `${timers} ${timers === 1 ? 'timer' : 'timers'}`;

        return (
          <>
            {draft.photo ? (
              <Image source={getPhotoUri(draft.photo)} style={styles.photo} />
            ) : null}
            <ThemedText type="titleM" themeColor="textHeading">
              {draft.name || 'Untitled recipe'}
            </ThemedText>
            <ThemedText type="bodyM" themeColor="textMuted">
              {describe(draft)}
            </ThemedText>
            <ListRow
              padding={rowPadding}
              title="Ingredients"
              detail={countIngredients(draft)}
              action="Edit"
              onPress={() => router.dismissTo('/add/ingredients')}
            />
            <ListRow
              padding={rowPadding}
              title="Steps"
              detail={timers ? `${steps}, ${timerText}` : steps}
              action="Edit"
              onPress={() => router.dismissTo('/add/steps')}
            />
            {/* TODO: Figma says "Estimated after you save". Nothing can estimate it yet. */}
            <ListRow
              padding={rowPadding}
              title="Nutrition"
              detail="Not available for your own recipes yet"
            />
            <Banner title="Private to you" body="It’s saved on this device, and only you see it." />
          </>
        );
      }}
    </AddRecipeStep>
  );
}

const styles = StyleSheet.create({
  photo: {
    width: '100%',
    height: 200,
    borderRadius: 20,
  },
});

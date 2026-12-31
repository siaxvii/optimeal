import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { NotFound } from '@/components/not-found';
import { Screen } from '@/components/screen';
import { SwapSheet } from '@/components/swap-sheet';
import { ThemedText } from '@/components/themed-text';
import { IngredientRow } from '@/components/ui/ingredient-row';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { useCookingRecipe } from '@/hooks/use-cooking-recipe';
import { useHousehold } from '@/hooks/use-household';
import { useOnboarding } from '@/hooks/use-onboarding';
import { useRecipe } from '@/hooks/use-recipe';
import { cooking, getSafeSwaps, toggleTicked } from '@/lib/cooking';
import { getMealNeeds } from '@/lib/household';

export default function GetReadyScreen() {
  const recipe = useCookingRecipe();
  const original = useRecipe(recipe?.id ?? '');
  const { ticked } = cooking.useValue();
  const { answers } = useOnboarding();
  const { people } = useHousehold();
  const [isSwapping, setIsSwapping] = useState(false);

  if (!recipe || !original) return <NotFound what="recipe" />;

  const { id, seasonings, ingredients, tools } = recipe;
  // Nobody knows here who is eating, so a swap has to be fine for everyone.
  const needs = getMealNeeds(answers, { people, ownMeals: [] }, 'Dinner');
  const options = getSafeSwaps(original, needs);

  const renderRow = (item: (typeof ingredients)[number]) => (
    <IngredientRow
      key={item.id}
      compact
      name={item.name}
      amount={item.amount}
      checked={ticked[id]?.includes(item.id)}
      onPress={() => toggleTicked(id, item.id)}
    />
  );

  return (
    <>
      <Screen
        footer={
          <>
            <PrimaryButton
              label="I’ve got everything"
              onPress={() => router.push(`/cook/${id}/step/1`)}
            />
            {options && (
              <TextButton
                label="Missing something? Swap it"
                onPress={() => setIsSwapping(true)}
              />
            )}
          </>
        }>
        <ThemedText type="displayL" themeColor="textHeading" accessibilityRole="header">
          Before you start
        </ThemedText>
        <ThemedText type="bodyL" themeColor="textMuted">
          Set everything out now, so you’re not hunting for it mid-cook.
        </ThemedText>
        {seasonings.length > 0 && (
          <View>
            <ThemedText type="titleM" themeColor="textHeading" accessibilityRole="header">
              Seasonings
            </ThemedText>
            {seasonings.map(renderRow)}
          </View>
        )}
        <View>
          <ThemedText type="titleM" themeColor="textHeading" accessibilityRole="header">
            Ingredients
          </ThemedText>
          {ingredients.map(renderRow)}
        </View>
        {tools.length > 0 && (
          <>
            <ThemedText type="titleM" themeColor="textHeading" accessibilityRole="header">
              Tools
            </ThemedText>
            <ThemedText type="bodyL" themeColor="textInk">
              {tools.join(', ')}
            </ThemedText>
          </>
        )}
      </Screen>
      {options && isSwapping && (
        <SwapSheet
          recipeId={id}
          {...options}
          avoided={needs.neverInclude}
          onClose={() => setIsSwapping(false)}
        />
      )}
    </>
  );
}

import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { NotFound } from '@/components/not-found';
import { Screen } from '@/components/screen';
import { SlideSwitch } from '@/components/slide-switch';
import { StepCard } from '@/components/step-card';
import { ThemedText } from '@/components/themed-text';
import { IngredientRow } from '@/components/ui/ingredient-row';
import { PrimaryButton } from '@/components/ui/primary-button';
import { Tabs } from '@/components/ui/tabs';
import { TextButton } from '@/components/ui/text-button';
import { useCookingRecipe } from '@/hooks/use-cooking-recipe';
import { getTimeText } from '@/lib/recipe';
import { cooking, toggleTicked } from '@/lib/cooking';
import { formatMinutes } from '@/lib/recipe-text';

const tabs = ['Ingredients', 'Steps'] as const;

export default function MethodOverviewScreen() {
  const recipe = useCookingRecipe();
  const { ticked } = cooking.useValue();
  const [tab, setTab] = useState<(typeof tabs)[number]>('Steps');

  if (!recipe) return <NotFound what="recipe" />;

  const { id, handsOnMinutes, isEstimated, serves } = recipe;
  const total = getTimeText(recipe);
  const time = [
    total && `${total} total`,
    handsOnMinutes && `${formatMinutes(handsOnMinutes)} hands-on`,
  ].filter(Boolean);

  return (
    <Screen
      footer={
        <>
          <PrimaryButton label="Start cooking" onPress={() => router.push(`/cook/${id}/ready`)} />
          {/* The recipe has the list of what is missing. */}
          <TextButton
            label="Add to shopping list"
            onPress={() => router.dismissTo(`/recipe/${id}`)}
          />
        </>
      }>
      <ThemedText type="displayL" themeColor="textHeading" accessibilityRole="header">
        {recipe.name}
      </ThemedText>
      <ThemedText type="bodyM" themeColor="textMuted">
        {time.length > 0 ? `${time.join(', ')}. ` : ''}Serves {isEstimated ? 'about ' : ''}{serves}.
      </ThemedText>
      <Tabs options={tabs} value={tab} onChange={setTab} />
      <SlideSwitch index={tabs.indexOf(tab)} edge={24} style={styles.tab}>
        {tab === 'Steps' ? (
          recipe.steps.map((step, index) => <StepCard key={index} number={index + 1} step={step} />)
        ) : (
          <View>
            {[...recipe.ingredients, ...recipe.seasonings].map((item) => (
              <IngredientRow
                key={item.id}
                compact
                name={item.name}
                amount={item.amount}
                checked={ticked[id]?.includes(item.id)}
                onPress={() => toggleTicked(id, item.id)}
              />
            ))}
          </View>
        )}
      </SlideSwitch>
    </Screen>
  );
}

const styles = StyleSheet.create({
  tab: {
    gap: 12,
  },
});

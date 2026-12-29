import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { MealRow } from '@/components/ui/meal-row';
import { PrimaryButton } from '@/components/ui/primary-button';
import { Tabs } from '@/components/ui/tabs';
import { useFindRecipe } from '@/hooks/use-recipe';
import { cookbook, getMissing, startEditing } from '@/lib/cookbook';

const tabs = ['All', 'Saved', 'My recipes'] as const;
type Tab = (typeof tabs)[number];

const empty: Record<Tab, string> = {
  All: 'Recipes you save or add show up here.',
  Saved: 'Tap the bookmark on a recipe to keep it here.',
  'My recipes': 'Add the recipes you already cook, so they’re all in one place.',
};

export default function CookbookScreen() {
  const params = useLocalSearchParams<{ tab?: string }>();
  const tab = tabs.find((name) => name === params.tab) ?? 'All';
  const { own, saved } = cookbook.useValue();
  const findRecipe = useFindRecipe();

  const ownIds = own.map((recipe) => recipe.id);
  const ids = {
    All: [...ownIds, ...saved.filter((id) => !ownIds.includes(id))],
    Saved: saved,
    'My recipes': ownIds,
  }[tab];
  const rows = ids.flatMap((id) => findRecipe(id) ?? []);

  const count = `${rows.length} ${rows.length === 1 ? 'recipe' : 'recipes'}`;
  const summary = { All: count, Saved: `${count} you saved`, 'My recipes': `${count} you added` };

  const handlePress = (id: string) => {
    const draft = own.find((recipe) => recipe.id === id && recipe.isDraft);
    if (draft) {
      startEditing(draft);
      router.push('/add/basics');
    } else router.push(`/recipe/${id}`);
  };

  return (
    <Screen
      bottomInset={false}
      contentStyle={styles.content}
      footer={<PrimaryButton label="Add a recipe" onPress={() => router.push('/add')} />}>
      <View>
        <ThemedText type="displayL" themeColor="textHeading" accessibilityRole="header">
          Cookbook
        </ThemedText>
        <ThemedText type="bodyL" themeColor="textMuted">
          {summary[tab]}
        </ThemedText>
      </View>
      <Tabs options={tabs} value={tab} onChange={(name) => router.setParams({ tab: name })} />
      {rows.length === 0 && (
        <ThemedText type="bodyL" themeColor="textMuted" style={styles.empty}>
          {empty[tab]}
        </ThemedText>
      )}
      {rows.map((recipe) => {
        const draft = own.find((item) => item.id === recipe.id && item.isDraft);
        return (
          <MealRow
            key={recipe.id}
            slot={draft ? 'Draft' : recipe.minutes > 0 ? `${recipe.minutes} min` : 'Any time'}
            name={recipe.name}
            meta={(draft && getMissing(draft)) ?? `Serves ${recipe.serves}`}
            photo={recipe.photo}
            onPress={() => handlePress(recipe.id)}
          />
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 16,
  },
  empty: {
    paddingTop: 44,
    paddingHorizontal: 24,
    textAlign: 'center',
  },
});

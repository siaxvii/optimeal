import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { SlideSwitch } from '@/components/slide-switch';
import { ThemedText } from '@/components/themed-text';
import { MealRow } from '@/components/ui/meal-row';
import { PrimaryButton } from '@/components/ui/primary-button';
import { RecipeTile } from '@/components/ui/recipe-tile';
import { SaveButton } from '@/components/ui/save-button';
import { Tabs } from '@/components/ui/tabs';
import { useFindRecipe } from '@/hooks/use-recipe';
import { cookbook, getMissing, startEditing } from '@/lib/cookbook';
import { getTimeText, type Recipe } from '@/lib/recipe';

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

  const isGrid = tab !== 'My recipes';
  const count = `${rows.length} ${rows.length === 1 ? 'recipe' : 'recipes'}`;

  const getTime = (item: Recipe) => {
    if (own.some((recipe) => recipe.id === item.id && recipe.isDraft)) return 'Draft';
    return getTimeText(item) || 'Any time';
  };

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
      footer={
        !isGrid || rows.length === 0 ? (
          <PrimaryButton label="Add a recipe" onPress={() => router.push('/add')} />
        ) : undefined
      }>
      <ThemedText type="displayL" themeColor="textHeading" accessibilityRole="header">
        Cookbook
      </ThemedText>
      {isGrid ? (
        <ThemedText type="bodyM" themeColor="textMuted">
          Your keepers. Cook one whenever you like.
        </ThemedText>
      ) : (
        <ThemedText type="bodyL" themeColor="textMuted">
          {count} you added
        </ThemedText>
      )}
      <Tabs options={tabs} value={tab} onChange={(name) => router.setParams({ tab: name })} />
      <SlideSwitch index={tabs.indexOf(tab)} edge={24} style={styles.recipes}>
        {rows.length === 0 && (
          <ThemedText type="bodyL" themeColor="textMuted" style={styles.empty}>
            {empty[tab]}
          </ThemedText>
        )}
        {isGrid && (
          <View style={styles.grid}>
            {rows.map((recipe) => (
              <View key={recipe.id} style={styles.tile}>
                <RecipeTile
                  name={recipe.name}
                  meta={getTime(recipe)}
                  photo={recipe.photo}
                  onPress={() => handlePress(recipe.id)}
                  action={
                    saved.includes(recipe.id) && (
                      <SaveButton recipeId={recipe.id} name={recipe.name} />
                    )
                  }
                />
              </View>
            ))}
          </View>
        )}
        {(isGrid ? [] : rows).map((recipe) => {
          const draft = own.find((item) => item.id === recipe.id && item.isDraft);
          return (
            <MealRow
              key={recipe.id}
              slot={getTime(recipe)}
              name={recipe.name}
              meta={(draft && getMissing(draft)) ?? `Serves ${recipe.serves}`}
              photo={recipe.photo}
              onPress={() => handlePress(recipe.id)}
            />
          );
        })}
      </SlideSwitch>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 10,
  },
  recipes: {
    gap: 10,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    // Each column has half of the 12pt gap on both sides.
    marginHorizontal: -6,
    rowGap: 16,
  },
  tile: {
    width: '50%',
    paddingHorizontal: 6,
  },
  empty: {
    paddingTop: 44,
    paddingHorizontal: 24,
    textAlign: 'center',
  },
});

import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { FilterSheet } from '@/components/filter-sheet';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Icon } from '@/components/ui/icon';
import { PrimaryButton } from '@/components/ui/primary-button';
import { RecipeTile } from '@/components/ui/recipe-tile';
import { Tabs } from '@/components/ui/tabs';
import { TextButton } from '@/components/ui/text-button';
import { TextField } from '@/components/ui/text-field';
import { recipes } from '@/constants/recipes';
import { useOnboarding } from '@/hooks/use-onboarding';
import { useTheme } from '@/hooks/use-theme';
import { getNutritionView } from '@/hooks/use-week';
import { filterRecipes, noFilters, recipeSearch, recipeTabs } from '@/lib/recipe-filters';

export default function RecipesScreen() {
  const theme = useTheme();
  const { answers } = useOnboarding();
  const search = recipeSearch.useValue();
  const [isFiltering, setIsFiltering] = useState(false);

  const { showNumbers } = getNutritionView(answers);
  const results = filterRecipes(recipes, answers, search);
  const isEmpty = results.length === 0;
  const query = search.query.trim();

  const clearAll = () => recipeSearch.set({ query: '', tab: 'All', filters: noFilters });

  return (
    <>
      <Screen
        bottomInset={false}
        contentStyle={isEmpty ? styles.emptyContent : styles.content}
        footer={
          isEmpty ? (
            <>
              <PrimaryButton label="Clear filters" onPress={clearAll} />
              <TextButton label="Add your own recipe" onPress={() => router.push('/add')} />
            </>
          ) : undefined
        }>
        <View style={styles.titleRow}>
          <View style={styles.title}>
            <ThemedText type="displayL" themeColor="textHeading" accessibilityRole="header">
              Recipes
            </ThemedText>
            {!isEmpty && (
              <ThemedText type="bodyM" themeColor="textMuted">
                Find something you’re in the mood for
              </ThemedText>
            )}
          </View>
          {!isEmpty && (
            <Pressable
              accessibilityRole="button"
              hitSlop={12}
              onPress={() => router.push('/add')}
              style={({ pressed }) => pressed && styles.pressed}>
              <ThemedText type="labelM" themeColor="textAccent">
                + Add recipe
              </ThemedText>
            </Pressable>
          )}
        </View>

        {/* The same field in both layouts, so typing goes on when nothing matches. */}
        <TextField
          key="search"
          label="Search"
          hideLabel={!isEmpty}
          help={isEmpty ? '0 recipes with your filters' : undefined}
          searchIcon
          placeholder="Search recipes or ingredients"
          returnKeyType="search"
          autoCorrect={false}
          value={search.query}
          onChangeText={(text) => recipeSearch.set({ query: text })}
          trailing={
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Filter recipes"
              hitSlop={12}
              onPress={() => setIsFiltering(true)}
              style={({ pressed }) => pressed && styles.pressed}>
              <Icon name="sliders" size={20} color="textAccent" />
            </Pressable>
          }
        />

        {isEmpty ? (
          <View style={styles.empty}>
            <Image
              source={require('@/assets/images/welcome/tofu-stir-fry.png')}
              style={styles.emptyPhoto}
            />
            <ThemedText type="titleM" themeColor="textHeading" style={styles.centered}>
              {query ? `Nothing matches “${query}”` : 'Nothing matches your filters'}
            </ThemedText>
            <ThemedText type="bodyL" themeColor="textMuted" style={styles.centered}>
              Check the spelling or remove a filter. Allergy filters stay on.
            </ThemedText>
          </View>
        ) : (
          <>
            <View style={[styles.pantry, { backgroundColor: theme.brandPine }]}>
              <View style={styles.title}>
                <ThemedText type="labelL" themeColor="textOnDark">
                  Cook with what you have
                </ThemedText>
                <ThemedText type="bodyM" themeColor="brandMint">
                  Start with your fridge
                </ThemedText>
              </View>
              <Pressable
                accessibilityRole="button"
                hitSlop={4}
                onPress={() => router.push('/kitchen')}
                style={({ pressed }) => [
                  styles.pantryButton,
                  { backgroundColor: theme.brandMint },
                  pressed && styles.pressed,
                ]}>
                <ThemedText type="labelM" themeColor="brandPine">
                  Add items
                </ThemedText>
              </Pressable>
            </View>

            <Tabs
              options={recipeTabs}
              value={search.tab}
              onChange={(tab) => recipeSearch.set({ tab })}
            />

            <View style={styles.grid}>
              {results.map((recipe) => (
                <View key={recipe.id} style={styles.tile}>
                  <RecipeTile
                    name={recipe.name}
                    meta={[
                      `${recipe.minutes} min`,
                      showNumbers && recipe.nutrition && `${recipe.nutrition.protein} g protein`,
                    ]
                      .filter(Boolean)
                      .join(', ')}
                    photo={recipe.photo}
                    onPress={() => router.push(`/recipe/${recipe.id}`)}
                  />
                </View>
              ))}
            </View>
          </>
        )}
      </Screen>
      {isFiltering && <FilterSheet onClose={() => setIsFiltering(false)} />}
    </>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 14,
    paddingTop: 4,
    paddingHorizontal: 16,
  },
  emptyContent: {
    paddingTop: 4,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  title: {
    flex: 1,
  },
  pantry: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingLeft: 16,
    paddingRight: 12,
    borderRadius: 8,
  },
  pantryButton: {
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    // Each column has half of the 16pt gap on both sides.
    marginHorizontal: -8,
    rowGap: 16,
  },
  tile: {
    width: '50%',
    paddingHorizontal: 8,
  },
  empty: {
    alignItems: 'center',
    gap: 14,
    paddingTop: 44,
  },
  emptyPhoto: {
    width: 176,
    height: 176,
    borderRadius: 88,
    opacity: 0.9,
  },
  centered: {
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});

import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useDeferredValue, useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { EmptyMessage } from '@/components/empty-message';
import { FilterSheet } from '@/components/filter-sheet';
import { Screen } from '@/components/screen';
import { SlideSwitch } from '@/components/slide-switch';
import { SourceSheet } from '@/components/source-sheet';
import { ThemedText } from '@/components/themed-text';
import { Chip } from '@/components/ui/chip';
import { Icon } from '@/components/ui/icon';
import { ListRow } from '@/components/ui/list-row';
import { PrimaryButton } from '@/components/ui/primary-button';
import { RecipeTile } from '@/components/ui/recipe-tile';
import { SaveButton } from '@/components/ui/save-button';
import { Tabs } from '@/components/ui/tabs';
import { TextButton } from '@/components/ui/text-button';
import { TextField } from '@/components/ui/text-field';
import { useOnboarding } from '@/hooks/use-onboarding';
import { useRecipePool, useSources } from '@/hooks/use-recipe';
import { getNutritionView } from '@/hooks/use-week';
import { kitchen } from '@/lib/kitchen';
import { getTimeText } from '@/lib/recipe';
import {
  filterRecipes,
  getRecipeTabs,
  getSafeRecipes,
  noFilters,
  recipeSearch,
} from '@/lib/recipe-filters';
import { plural } from '@/lib/week';

/** How many recipes to add at a time. Hundreds of photos at once are slow on a phone. */
const pageSize = 24;
/** About as many as fit on the screen. */
const preloadCount = 4;
const preloadDelay = 1000;

export default function RecipesScreen() {
  const { answers } = useOnboarding();
  const search = recipeSearch.useValue();
  const { have } = kitchen.useValue();
  const [isFiltering, setIsFiltering] = useState(false);
  const [isChoosingSource, setIsChoosingSource] = useState(false);
  const [shown, setShown] = useState(pageSize);

  const { showNumbers } = getNutritionView(answers);
  // The tabs react at once. The recipes follow, because a page of them takes longer to draw.
  const tab = useDeferredValue(search.tab);
  const sources = useDeferredValue(search.sources);
  const pool = useRecipePool(sources);
  const results = filterRecipes(pool, { ...search, tab });
  const isEmpty = results.length === 0;
  const query = search.query.trim();
  const tabs = getRecipeTabs(pool);
  const allSources = useSources();
  const sourceName =
    search.sources.length === 1
      ? (allSources.find(({ id }) => id === search.sources[0])?.name ?? '1 source')
      : plural(search.sources.length, 'source');
  const hasSource = search.sources.length > 0;

  // Gets the first photos of every tab, so the cards don't slide in empty.
  useEffect(() => {
    const timer = setTimeout(() => {
      const safe = getSafeRecipes(answers);
      const photos = getRecipeTabs(safe).flatMap((name) =>
        filterRecipes(safe, { query: '', tab: name, filters: noFilters })
          .slice(0, preloadCount)
          .flatMap(({ photo }) => (typeof photo === 'string' ? photo : []))
      );
      Image.prefetch([...new Set(photos)]).catch(() => {});
    }, preloadDelay);
    return () => clearTimeout(timer);
  }, [answers]);

  const clearAll = () =>
    recipeSearch.set({ query: '', tab: 'All', filters: noFilters, sources: [] });
  const clearSources = () => {
    recipeSearch.set({ sources: [] });
    setShown(pageSize);
  };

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

        {search.choosing && (
          <ListRow
            title={`Picking ${search.choosing.label}`}
            detail="Open a recipe to use it"
            action="Cancel"
            onPress={() => recipeSearch.set({ choosing: null })}
          />
        )}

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

        <View style={styles.chips}>
          {hasSource && (
            <Chip
              selected
              label={sourceName}
              removeLabel={`Show recipes from everywhere, not only ${sourceName}`}
              onPress={clearSources}
            />
          )}
          <Chip label="All sources" accent onPress={() => setIsChoosingSource(true)} />
        </View>

        {isEmpty ? (
          <EmptyMessage
            photo={require('@/assets/images/welcome/tofu-stir-fry.png')}
            title={query ? `Nothing matches “${query}”` : 'Nothing matches your filters'}
            body="Check the spelling or remove a filter. Allergy filters stay on."
          />
        ) : (
          <>
            {!hasSource && (
              <ListRow
                icon="refrigerator"
                title="Cook with what you have"
                detail={
                  have.length > 0
                    ? `${plural(have.length, 'item')} in your kitchen`
                    : 'Tell us what’s in your fridge'
                }
                action="Add items"
                onPress={() => router.push('/kitchen')}
              />
            )}

            <Tabs
              scrolls
              options={tabs}
              value={search.tab}
              onChange={(tab) => {
                recipeSearch.set({ tab });
                setShown(pageSize);
              }}
            />

            {hasSource && (
              <ThemedText type="bodyM" themeColor="textMuted" accessibilityLiveRegion="polite">
                {plural(results.length, 'recipe')} from {sourceName}
              </ThemedText>
            )}

            <SlideSwitch index={tabs.indexOf(tab)} edge={16} style={styles.results}>
              <View style={styles.grid}>
                {results.slice(0, shown).map((recipe) => (
                  <View key={recipe.id} style={styles.tile}>
                    <RecipeTile
                      name={recipe.name}
                      meta={[
                        getTimeText(recipe),
                        showNumbers && recipe.nutrition && `${recipe.nutrition.protein} g protein`,
                      ]
                        .filter(Boolean)
                        .join(', ')}
                      photo={recipe.photo}
                      onPress={() => router.push(`/recipe/${recipe.id}`)}
                      // Your own recipes are in the cookbook already.
                      action={
                        recipe.isOwn ? undefined : (
                          <SaveButton recipeId={recipe.id} name={recipe.name} />
                        )
                      }
                    />
                  </View>
                ))}
              </View>
              {results.length > shown && (
                <TextButton
                  label={`Show more of ${results.length} recipes`}
                  onPress={() => setShown(shown + pageSize)}
                />
              )}
            </SlideSwitch>
          </>
        )}
      </Screen>
      {isFiltering && <FilterSheet onClose={() => setIsFiltering(false)} />}
      {isChoosingSource && (
        <SourceSheet
          onApply={() => setShown(pageSize)}
          onClose={() => setIsChoosingSource(false)}
        />
      )}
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
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  results: {
    gap: 14,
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
  pressed: {
    opacity: 0.7,
  },
});

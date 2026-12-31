import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NotFound } from '@/components/not-found';
import { Screen } from '@/components/screen';
import { Sheet } from '@/components/sheet';
import { SlideSwitch } from '@/components/slide-switch';
import { StepCard } from '@/components/step-card';
import { ThemedText } from '@/components/themed-text';
import { Banner } from '@/components/ui/banner';
import { Icon } from '@/components/ui/icon';
import { IngredientRow } from '@/components/ui/ingredient-row';
import { ListRow } from '@/components/ui/list-row';
import { MacroStat } from '@/components/ui/macro-stat';
import { PrimaryButton } from '@/components/ui/primary-button';
import { SaveButton } from '@/components/ui/save-button';
import { Tabs } from '@/components/ui/tabs';
import { TextButton } from '@/components/ui/text-button';
import { getFood } from '@/constants/foods';
import { useHousehold } from '@/hooks/use-household';
import { useOnboarding } from '@/hooks/use-onboarding';
import { useRecipe } from '@/hooks/use-recipe';
import { useTheme } from '@/hooks/use-theme';
import { getNutritionView, useWeek } from '@/hooks/use-week';
import { joinNames } from '@/lib/allergens';
import { cookbook, deleteOwnRecipe, startEditing } from '@/lib/cookbook';
import { cooking, toggleTicked } from '@/lib/cooking';
import { adaptForEveryone, describeMisfit, fromEveryoneId } from '@/lib/everyone';
import { getMealNeeds } from '@/lib/household';
import { goBack, openWeek } from '@/lib/navigation';
import { showNotice } from '@/lib/notice';
import { setMeal } from '@/lib/planner';
import { describeRecipe, getShoppable, type RecipeIngredient } from '@/lib/recipe';
import { getConflicts, recipeSearch } from '@/lib/recipe-filters';
import { addToList, useShopping } from '@/lib/shopping';
import { canPlan, parseMealKey } from '@/lib/week';

const tabs = ['Ingredients', 'Steps'] as const;

const isPantry = ({ food }: RecipeIngredient) =>
  food !== undefined && getFood(food).section === 'Pantry';

export default function RecipeScreen() {
  const { id, from } = useLocalSearchParams<{ id: string; from?: 'week' | 'kitchen' }>();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { answers } = useOnboarding();
  const recipe = useRecipe(id);
  const { notes, own } = cookbook.useValue();
  const { ticked } = cooking.useValue();
  const { people, ownMeals, eaters } = useHousehold();
  const { key } = useWeek();
  const { added } = useShopping(key);
  const { choosing } = recipeSearch.useValue();
  const [tab, setTab] = useState<(typeof tabs)[number]>('Ingredients');
  const [isDeleting, setIsDeleting] = useState(false);

  if (!recipe) return <NotFound what="recipe" />;

  const have = ticked[id] ?? [];
  const missing = getShoppable(recipe).filter((item) => !have.includes(item.id));
  const addedCount = added[id]?.length;
  const { nutrition, source } = recipe;
  const { showNumbers } = getNutritionView(answers);
  const conflicts = getConflicts(recipe, answers.neverInclude);
  // A meal can be only for you, or for everyone in the household.
  const choosingType = choosing ? parseMealKey(choosing.key).type : undefined;
  const usualId = fromEveryoneId(id);
  const isForAll = choosingType === undefined || !ownMeals.includes(choosingType);
  const misfit = isForAll && people.length > 0 ? describeMisfit(recipe, people) : '';
  const canAdapt =
    isForAll && (misfit || conflicts.length > 0) && adaptForEveryone(recipe, eaters) !== undefined;

  const shoppable = getShoppable({ ...recipe, seasonings: [] });
  // Oils and sauces go last, because most people have them.
  const ingredients = [
    ...shoppable.filter((item) => !isPantry(item)),
    ...shoppable.filter(isPantry),
  ];

  const handleAdd = () => {
    addToList(key, id, missing.map((item) => item.id));
    if (from === 'kitchen') router.navigate('/shopping');
  };

  const handleDelete = () => {
    setIsDeleting(false);
    goBack('/cookbook');
    deleteOwnRecipe(id);
  };

  const isChoosing = choosing !== null && from === undefined;
  const handleChoose = () => {
    if (!choosing) return;
    setMeal(choosing.week, choosing.key, id);
    recipeSearch.set({ choosing: null });
    openWeek();
    showNotice(`${recipe.name} is on for ${choosing.label}.`);
  };

  const renderRow = (item: RecipeIngredient, compact: boolean) => (
    <IngredientRow
      key={item.id}
      compact={compact}
      name={item.name}
      amount={item.amount}
      checked={have.includes(item.id)}
      onPress={() => toggleTicked(id, item.id)}
    />
  );

  let listButton = (
    <TextButton
      label={missing.length > 0 ? `Add ${missing.length} to shopping list` : 'You have everything'}
      disabled={missing.length === 0}
      onPress={handleAdd}
    />
  );
  if (from === 'week') {
    listButton = (
      <TextButton
        label="On your shopping list. View list"
        onPress={() => router.navigate('/shopping')}
      />
    );
  } else if (addedCount) {
    listButton = (
      <TextButton
        label={`Added ${addedCount} ${addedCount === 1 ? 'item' : 'items'}. View list`}
        onPress={() => router.navigate('/shopping')}
      />
    );
  }

  return (
    <Screen
      topInset={false}
      statusBar={recipe.photo ? 'light' : 'dark'}
      contentStyle={styles.content}
      footerStyle={{ paddingTop: 14, backgroundColor: theme.bgSurface }}
      footer={
        <>
          {isChoosing ? (
            <PrimaryButton
              label={`Use for ${choosing.label}`}
              disabled={
                !canPlan(
                  recipe,
                  choosingType
                    ? getMealNeeds(answers, { people, ownMeals }, choosingType)
                    : answers
                )
              }
              onPress={handleChoose}
            />
          ) : (
            <PrimaryButton
              label="Start cooking"
              disabled={recipe.steps.length === 0}
              onPress={() => router.push(`/cook/${id}`)}
            />
          )}
          {listButton}
        </>
      }>
      <View style={[styles.hero, { backgroundColor: theme.bgMint }]}>
        {recipe.photo ? <Image source={recipe.photo} style={StyleSheet.absoluteFill} /> : null}
        <View style={[styles.heroButtons, { top: Math.max(insets.top, 12) + 12 }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            onPress={() => goBack('/recipes')}
            style={({ pressed }) => [
              styles.roundButton,
              { backgroundColor: theme.bgSurface, borderColor: theme.lineSubtle },
              pressed && styles.pressed,
            ]}>
            <Icon name="back" size={20} color="textInk" />
          </Pressable>
          <SaveButton recipeId={id} name={recipe.name} size="large" />
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.title}>
          <ThemedText type="displayXL" themeColor="textHeading" accessibilityRole="header">
            {recipe.name}
          </ThemedText>
          <ThemedText type="bodyM" themeColor="textMuted">
            {describeRecipe(recipe)}
          </ThemedText>
        </View>

        {conflicts.length > 0 && (
          <Banner
            title="Contains something you avoid"
            body={`This looks like it has ${joinNames(conflicts)}, so we keep it out of your plans.`}
          />
        )}

        {usualId !== undefined && !misfit ? (
          <ListRow
            title="Changed for everyone"
            detail="Some ingredients are swapped"
            action="See swaps"
            onPress={() => router.push(`/household/cook/${usualId}`)}
          />
        ) : null}
        {misfit ? <Banner title="Not for everyone yet" body={misfit} /> : null}
        {canAdapt && (
          <ListRow
            title={people.length > 0 ? 'Make it work for everyone' : 'Make it work for you'}
            detail="Swap the ingredients that don’t fit"
            action="See swaps"
            onPress={() => router.push(`/household/cook/${id}`)}
          />
        )}

        {source?.library && conflicts.length === 0 && answers.neverInclude.length > 0 && (
          <Banner
            title="Check the labels"
            body={`We found no ${joinNames(answers.neverInclude, 'or')} here, but we only read the names of the ingredients.`}
          />
        )}

        {showNumbers && nutrition && (
          <View style={styles.macros}>
            <MacroStat value={String(nutrition.kcal)} label="Calories" />
            <MacroStat value={`${nutrition.protein} g`} label="Protein" />
            <MacroStat value={`${nutrition.carbs} g`} label="Carbs" />
            <MacroStat value={`${nutrition.fat} g`} label="Fat" />
          </View>
        )}
        {showNumbers && nutrition && recipe.isEstimated && (
          <ThemedText type="caption" themeColor="textMuted">
            Per serving, estimated from the ingredients
          </ThemedText>
        )}

        <Tabs options={tabs} value={tab} onChange={setTab} />

        <SlideSwitch index={tabs.indexOf(tab)} edge={24} style={styles.tab}>
          {tab === 'Ingredients' ? (
            <>
              <ThemedText type="bodyM" themeColor="textMuted">
                {from === 'kitchen'
                  ? 'We ticked what you told us you have.'
                  : 'Got some of this already? Tick it off.'}
              </ThemedText>
              <View>
                {ingredients.map((item) => renderRow(item, false))}
                {recipe.seasonings.length > 0 && (
                  <ThemedText type="titleM" themeColor="textHeading" accessibilityRole="header">
                    Seasonings
                  </ThemedText>
                )}
                {recipe.seasonings.map((item) => renderRow(item, true))}
              </View>
            </>
          ) : (
            <View style={styles.steps}>
              {recipe.steps.map((step, index) => (
                <StepCard key={index} number={index + 1} step={step} />
              ))}
            </View>
          )}
        </SlideSwitch>

        {notes[id] ? <Banner title="Your note" body={notes[id]} /> : null}
        {source && (
          <ListRow
            title={`From ${source.site}`}
            detail={
              source.library
                ? `Recipe and photo through ${source.library}`
                : source.author
                  ? `By ${source.author}`
                  : 'The original recipe'
            }
            action="Open"
            onPress={() => WebBrowser.openBrowserAsync(source.url)}
          />
        )}
        {recipe.isOwn && (
          <View>
            <TextButton
              label="Edit recipe"
              onPress={() => {
                const draft = own.find((item) => item.id === id);
                if (!draft) return;
                startEditing(draft);
                router.push('/add/basics');
              }}
            />
            <TextButton label="Delete recipe" onPress={() => setIsDeleting(true)} />
          </View>
        )}
      </View>

      <Sheet
        visible={isDeleting}
        title={`Delete ${recipe.name}?`}
        onClose={() => setIsDeleting(false)}
        footer={
          <>
            <PrimaryButton label="Delete recipe" onPress={handleDelete} />
            <TextButton label="Keep it" onPress={() => setIsDeleting(false)} />
          </>
        }>
        <ThemedText type="bodyL" themeColor="textMuted">
          It’s only saved on this device, so you can’t get it back.
        </ThemedText>
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 0,
    paddingHorizontal: 0,
  },
  hero: {
    height: 280,
  },
  heroButtons: {
    position: 'absolute',
    left: 16,
    right: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  roundButton: {
    padding: 11,
    borderWidth: 1,
    borderRadius: 100,
  },
  body: {
    gap: 16,
    paddingTop: 20,
    paddingHorizontal: 24,
  },
  title: {
    gap: 4,
  },
  macros: {
    flexDirection: 'row',
    gap: 9,
  },
  tab: {
    gap: 16,
  },
  steps: {
    gap: 12,
  },
  pressed: {
    opacity: 0.7,
  },
});

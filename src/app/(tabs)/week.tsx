import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyWeek } from '@/components/empty-week';
import { MealActionsSheet } from '@/components/meal-actions-sheet';
import { MealSwapSheet } from '@/components/meal-swap-sheet';
import { OfflineWeek } from '@/components/offline-week';
import { column } from '@/components/screen';
import { SlideSwitch, slideTiming } from '@/components/slide-switch';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Icon } from '@/components/ui/icon';
import { ListRow } from '@/components/ui/list-row';
import { LockBadge } from '@/components/ui/lock-badge';
import { MacroStat } from '@/components/ui/macro-stat';
import { TextButton } from '@/components/ui/text-button';
import { WeekMealRow } from '@/components/ui/week-meal-row';
import { useHousehold } from '@/hooks/use-household';
import { useIsOffline } from '@/hooks/use-is-offline';
import { useOnboarding } from '@/hooks/use-onboarding';
import { useTheme } from '@/hooks/use-theme';
import { getNutritionView, useWeek } from '@/hooks/use-week';
import { getHolidayRule } from '@/lib/holiday';
import { getMealNeeds } from '@/lib/household';
import { blocksViewer, planner } from '@/lib/planner';
import { getTimeText } from '@/lib/recipe';
import { getSafeRecipes } from '@/lib/recipe-filters';
import { getMealKey, getPlanned, mealSlots, mealTypes, type DayPlan } from '@/lib/week';

const mealNames = (day: DayPlan) =>
  mealSlots.map((slot) => `${slot}: ${day[slot]?.name ?? 'nothing planned'}`).join(', ');

export default function WeekScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { answers } = useOnboarding();
  const { plan, planned, locked, holiday, today, days, todayIndex, range } = useWeek();
  const { prep } = planner.useValue();
  const { people, ownMeals, shared } = useHousehold();
  const isOffline = useIsOffline();
  // Follows today until another day is picked.
  const [pickedIndex, setPickedIndex] = useState<number>();
  const [swapping, setSwapping] = useState<string>();
  const [acting, setActing] = useState<string>();

  const selected = pickedIndex ?? todayIndex;
  const highlight = useSharedValue(selected);
  useEffect(() => {
    highlight.set(withTiming(selected, slideTiming));
  }, [highlight, selected]);
  const highlightStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: `${highlight.get() * 100}%` }],
  }));

  if (!planned) return <EmptyWeek />;
  if (isOffline) return <OfflineWeek />;

  const day = plan[selected];
  const { showNumbers, goals } = getNutritionView(answers);

  const meals = getPlanned(day).map(({ recipe }) => recipe);
  const rule = getHolidayRule(holiday, days[selected].key);
  const needsCheckIn = answers.fodmap?.ends !== undefined && answers.fodmap.ends <= today;
  // Easy days only have dinner. Desserts are not for every day, so an empty one is not shown.
  const openTypes = mealTypes.filter((type) =>
    rule?.kind === 'easy' ? type === 'Dinner' : answers.mealTypes.includes(type) && type !== 'Dessert'
  );
  const hasRecipes = openTypes.some(
    (type) => getSafeRecipes(getMealNeeds(answers, { people, ownMeals }, type)).length > 0
  );
  const handleSwap = (key: string) => {
    if (!blocksViewer(key)) setSwapping(key);
  };
  const counted = meals.filter((recipe) => recipe.nutrition).length;
  // Zeros would look like the meals have no calories, when the numbers are just missing.
  const showTotals = showNumbers && (counted > 0 || meals.length === 0);
  const total = (key: 'kcal' | 'protein' | 'carbs' | 'fat') =>
    meals.reduce((sum, recipe) => sum + (recipe.nutrition?.[key] ?? 0), 0);

  return (
    <ThemedView type="bgSurface" style={styles.screen}>
      <StatusBar style="light" />
      <View style={{ height: insets.top, backgroundColor: theme.brandPine }} />
      <ScrollView style={styles.screen}>
        <View style={{ backgroundColor: theme.brandPine }}>
          {/* Shows when the list is pulled down, so the top stays dark green. */}
          <View style={[styles.overscroll, { backgroundColor: theme.brandPine }]} />
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <View>
                <ThemedText type="displayL" themeColor="textOnDark" accessibilityRole="header">
                  This week
                </ThemedText>
                <ThemedText type="bodyM" themeColor="brandMint">
                  {range}
                </ThemedText>
              </View>
              <View style={styles.actions}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={shared ? 'Our week' : 'Household'}
                  hitSlop={10}
                  onPress={() => router.push(shared ? '/our-week' : '/household')}
                  style={({ pressed }) => pressed && styles.pressed}>
                  <Icon name="users" size={22} color="textOnDark" />
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Plan preferences"
                  hitSlop={10}
                  onPress={() => router.push('/plan-preferences')}
                  style={({ pressed }) => pressed && styles.pressed}>
                  <Icon name="sliders" size={22} color="textOnDark" />
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Settings"
                  hitSlop={10}
                  onPress={() => router.push('/settings')}
                  style={({ pressed }) => pressed && styles.pressed}>
                  <Icon name="settings" size={22} color="textOnDark" />
                </Pressable>
              </View>
            </View>

            <View accessibilityRole="tablist" style={styles.days}>
              <Animated.View pointerEvents="none" style={[styles.highlight, highlightStyle]}>
                <View style={[styles.highlightFill, { backgroundColor: theme.brandMint }]} />
              </Animated.View>
              {days.map((date, index) => {
                const isSelected = index === selected;
                const color = isSelected ? 'brandPine' : 'textOnDark';
                return (
                  <Pressable
                    key={date.weekday}
                    accessibilityRole="tab"
                    aria-selected={isSelected}
                    accessibilityLabel={`${date.label}. ${mealNames(plan[index])}`}
                    onPress={() => setPickedIndex(index)}
                    style={styles.day}>
                    <ThemedText type="caption" themeColor={isSelected ? 'brandPine' : 'brandMint'}>
                      {date.weekday.slice(0, 3)}
                    </ThemedText>
                    <ThemedText type="labelM" themeColor={color}>
                      {date.dayOfMonth}
                    </ThemedText>
                    <View style={styles.dayPhotos}>
                      {mealSlots.map((slot) => (
                        <View key={slot}>
                          <Image
                            source={plan[index][slot]?.photo}
                            style={[styles.dayPhoto, { backgroundColor: theme.brandPrimary }]}
                          />
                          {plan[index][slot] && locked.includes(getMealKey(index, slot)) && (
                            <LockBadge size={18} />
                          )}
                        </View>
                      ))}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>

        <SlideSwitch index={selected}>
          <View style={styles.content}>
            <View style={styles.dayTitle}>
              <ThemedText type="titleM" themeColor="textHeading" accessibilityRole="header">
                {days[selected].weekday}
              </ThemedText>
              {showTotals && (
                <ThemedText type="bodyM" themeColor="textMuted">
                  {total('kcal').toLocaleString('en-US')} of{' '}
                  {goals.calories.toLocaleString('en-US')} calories
                </ThemedText>
              )}
            </View>

            {showTotals && (
              <View style={styles.macros}>
                {(['protein', 'carbs', 'fat'] as const).map((macro) => (
                  <MacroStat
                    key={macro}
                    value={`${total(macro)} g`}
                    label={macro[0].toUpperCase() + macro.slice(1)}
                    macro={macro}
                    progress={total(macro) / goals[macro]}
                  />
                ))}
              </View>
            )}

            {showNumbers && counted < meals.length && (
              <ThemedText type="caption" themeColor="textMuted">
                {counted === 0
                  ? 'We don’t have nutrition numbers for these meals yet.'
                  : `Counts ${counted} of ${meals.length} meals. We don’t have numbers for the rest yet.`}
              </ThemedText>
            )}

            {needsCheckIn && (
              <ListRow
                title="Low FODMAP check-in"
                detail="The date you picked is here. What’s next?"
                action="Open"
                onPress={() => router.push('/plan/low-fodmap')}
              />
            )}
            {prep?.days.includes(days[selected].weekday) && (
              <ListRow
                title={`${days[selected].weekday} prep`}
                detail="Cook ahead for the next few days"
                action="Open"
                onPress={() => router.push(`/plan/prep-day?day=${days[selected].weekday}`)}
              />
            )}

            {rule?.kind === 'away' ? (
              <ThemedText type="bodyL" themeColor="textMuted" style={styles.centered}>
                You’re away, so nothing is planned.
              </ThemedText>
            ) : meals.length > 0 || hasRecipes ? (
              <View style={styles.meals}>
                {meals.length > 0 && (
                  <ThemedText type="caption" themeColor="textMuted">
                    Press and hold a meal to lock, save or skip it
                  </ThemedText>
                )}
                {mealTypes.map((type) => {
                  const recipe = day[type];
                  const key = getMealKey(selected, type);
                  if (!recipe) {
                    if (!openTypes.includes(type)) return null;
                    return (
                      <ListRow
                        key={type}
                        title={type}
                        detail="Nothing planned"
                        action="Add"
                        onPress={() => handleSwap(key)}
                      />
                    );
                  }
                  const kcal = showNumbers && recipe.nutrition && `${recipe.nutrition.kcal} calories`;
                  return (
                    <WeekMealRow
                      key={type}
                      meal={type}
                      isLocked={locked.includes(key)}
                      showsHold={meals[0] === recipe}
                      name={recipe.name}
                      detail={[getTimeText(recipe), kcal]
                        .filter(Boolean)
                        .join(', ')}
                      photo={recipe.photo}
                      onPress={() => router.push(`/recipe/${recipe.id}?from=week`)}
                      onLongPress={() => setActing(key)}
                      onSwap={() => handleSwap(key)}
                    />
                  );
                })}
              </View>
            ) : (
              <View>
                <ThemedText type="bodyL" themeColor="textMuted" style={styles.centered}>
                  We don’t have a recipe that fits your allergies and diet yet, so we left this week
                  empty.
                </ThemedText>
                <TextButton
                  label="Change preferences"
                  onPress={() => router.push('/plan-preferences')}
                />
              </View>
            )}

            {showTotals && counted === meals.length && meals.some((recipe) => recipe.isEstimated) && (
              <ThemedText type="caption" themeColor="textMuted">
                Nutrition is per person, estimated from the ingredients
              </ThemedText>
            )}
          </View>
        </SlideSwitch>
      </ScrollView>
      {acting && (
        <MealActionsSheet
          mealKey={acting}
          onSwap={() => {
            setActing(undefined);
            handleSwap(acting);
          }}
          onClose={() => setActing(undefined)}
        />
      )}
      {swapping && <MealSwapSheet mealKey={swapping} onClose={() => setSwapping(undefined)} />}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    ...column,
    gap: 18,
    paddingTop: 24,
    paddingBottom: 20,
    paddingHorizontal: 14,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
  },
  actions: {
    flexDirection: 'row',
    gap: 22,
  },
  overscroll: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: '100%',
    height: 1000,
  },
  days: {
    flexDirection: 'row',
    marginHorizontal: -2,
  },
  highlight: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: `${100 / 7}%`,
    paddingHorizontal: 2,
  },
  highlightFill: {
    flex: 1,
    borderRadius: 24,
  },
  day: {
    flex: 1,
    height: 200,
    paddingTop: 10,
    alignItems: 'center',
  },
  dayPhotos: {
    gap: 12,
    marginTop: 12,
  },
  dayPhoto: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  content: {
    ...column,
    gap: 24,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  dayTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  macros: {
    flexDirection: 'row',
    gap: 17,
  },
  meals: {
    gap: 12,
  },
  centered: {
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});

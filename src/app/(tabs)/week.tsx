import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { column } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Icon } from '@/components/ui/icon';
import { MacroStat } from '@/components/ui/macro-stat';
import { TextButton } from '@/components/ui/text-button';
import { WeekMealRow } from '@/components/ui/week-meal-row';
import { useOnboarding } from '@/hooks/use-onboarding';
import { useTheme } from '@/hooks/use-theme';
import { getNutritionView, useWeek } from '@/hooks/use-week';
import { showNotice } from '@/lib/notice';
import type { Recipe } from '@/lib/recipe';
import { mealSlots, type DayPlan } from '@/lib/week';

const mealNames = (day: DayPlan) =>
  mealSlots.map((slot) => `${slot}: ${day[slot]?.name ?? 'nothing planned'}`).join(', ');

export default function WeekScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { answers } = useOnboarding();
  const { plan, days, todayIndex, range } = useWeek();
  // Follows today until another day is picked.
  const [pickedIndex, setPickedIndex] = useState<number>();

  const selected = pickedIndex ?? todayIndex;
  const day = plan[selected];
  const { showNumbers, goals } = getNutritionView(answers);

  const meals = Object.values(day).filter((recipe): recipe is Recipe => recipe !== undefined);
  const total = (key: 'kcal' | 'protein' | 'carbs' | 'fat') =>
    meals.reduce((sum, recipe) => sum + (recipe.nutrition?.[key] ?? 0), 0);

  return (
    <ThemedView type="bgSurface" style={styles.screen}>
      <StatusBar style="light" />
      <View style={{ height: insets.top, backgroundColor: theme.brandPine }} />
      <ScrollView style={styles.screen}>
        <View style={{ backgroundColor: theme.brandPine }}>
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
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Plan preferences"
                hitSlop={12}
                onPress={() => router.push('/plan-preferences')}
                style={({ pressed }) => pressed && styles.pressed}>
                <Icon name="sliders" size={20} color="textOnDark" />
              </Pressable>
            </View>

            <View accessibilityRole="tablist" style={styles.days}>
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
                    style={[styles.day, isSelected && { backgroundColor: theme.brandMint }]}>
                    <ThemedText type="caption" themeColor={isSelected ? 'brandPine' : 'brandMint'}>
                      {date.weekday.slice(0, 3)}
                    </ThemedText>
                    <ThemedText type="labelM" themeColor={color}>
                      {date.dayOfMonth}
                    </ThemedText>
                    <View style={styles.dayPhotos}>
                      {mealSlots.map((slot) => (
                        <Image
                          key={slot}
                          source={plan[index][slot]?.photo}
                          style={[styles.dayPhoto, { backgroundColor: theme.brandPrimary }]}
                        />
                      ))}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>

        <View style={styles.content}>
          <View style={styles.dayTitle}>
            <ThemedText type="titleM" themeColor="textHeading" accessibilityRole="header">
              {days[selected].weekday}
            </ThemedText>
            {showNumbers && (
              <ThemedText type="bodyM" themeColor="textMuted">
                {total('kcal').toLocaleString('en-US')} of{' '}
                {goals.calories.toLocaleString('en-US')} kcal
              </ThemedText>
            )}
          </View>

          {showNumbers && (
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

          {meals.length > 0 ? (
            <View style={styles.meals}>
              {mealSlots.map((slot) => {
                const recipe = day[slot];
                if (!recipe) return null;
                const kcal = showNumbers && recipe.nutrition && `${recipe.nutrition.kcal} kcal`;
                return (
                  <WeekMealRow
                    key={slot}
                    meal={slot}
                    name={recipe.name}
                    detail={[`${recipe.minutes} min`, kcal].filter(Boolean).join(', ')}
                    photo={recipe.photo}
                    onPress={() => router.push(`/recipe/${recipe.id}?from=week`)}
                    // TODO: Open Swap Meal (P2 in Figma) once it exists.
                    onSwap={() => showNotice('Swapping meals is coming soon.')}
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
        </View>
      </ScrollView>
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
    paddingTop: 11,
    paddingBottom: 20,
    paddingHorizontal: 14,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
  },
  days: {
    flexDirection: 'row',
    gap: 4,
  },
  day: {
    flex: 1,
    height: 200,
    paddingTop: 10,
    borderRadius: 24,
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

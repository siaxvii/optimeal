import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Banner } from '@/components/ui/banner';
import { MealRow } from '@/components/ui/meal-row';
import { useWeek } from '@/hooks/use-week';
import { getPlanned } from '@/lib/week';

/** The week tab without a connection: today and the days after it. */
export function OfflineWeek() {
  const { plan, days, todayIndex } = useWeek();

  return (
    <Screen bottomInset={false} contentStyle={styles.content}>
      <ThemedText type="displayL" themeColor="textHeading" accessibilityRole="header">
        This week
      </ThemedText>
      <Banner
        title="You’re offline"
        body="Your week and recipes still work. Swaps and stores come back when you reconnect."
      />
      {days.slice(todayIndex).map(({ weekday }, index) => {
        const meals = getPlanned(plan[todayIndex + index]);
        if (meals.length === 0) return null;
        return (
          <View key={weekday} style={styles.day}>
            <ThemedText type="titleM" themeColor="textInk" accessibilityRole="header">
              {weekday}
            </ThemedText>
            {meals.map(({ type, recipe }) => (
              <MealRow
                key={type}
                slot={type}
                name={recipe.name}
                meta="Saved on this phone"
                photo={recipe.photo}
                onPress={() => router.push(`/recipe/${recipe.id}?from=week`)}
              />
            ))}
          </View>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 16,
  },
  day: {
    gap: 12,
  },
});

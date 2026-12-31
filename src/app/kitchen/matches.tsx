import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { BackButton } from '@/components/back-button';
import { column, Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { SaveButton } from '@/components/ui/save-button';
import { TextButton } from '@/components/ui/text-button';
import { getFood } from '@/constants/foods';
import { useHousehold } from '@/hooks/use-household';
import { useOnboarding } from '@/hooks/use-onboarding';
import { useTheme } from '@/hooks/use-theme';
import { setTicked } from '@/lib/cooking';
import { getMealNeeds } from '@/lib/household';
import { findMatches, getTickedFromKitchen, kitchen } from '@/lib/kitchen';
import { getSafeRecipes } from '@/lib/recipe-filters';

export default function MatchesScreen() {
  const theme = useTheme();
  const { answers } = useOnboarding();
  const { people, ownMeals } = useHousehold();
  const { have } = kitchen.useValue();
  const matches = findMatches(getSafeRecipes(getMealNeeds(answers, { people, ownMeals }, 'Dinner')), have);

  return (
    <Screen
      background="bgSurface"
      contentStyle={styles.content}
      header={
        <View style={styles.header}>
          <BackButton fallback="/kitchen" />
        </View>
      }>
      <View style={styles.title}>
        <ThemedText type="displayL" themeColor="textHeading" accessibilityRole="header">
          {matches.length > 0 ? 'Your best matches' : 'No matches yet'}
        </ThemedText>
        <ThemedText type="bodyM" themeColor="textMuted">
          {matches.length > 0
            ? 'Green shows what you already have.'
            : 'Add a few more ingredients and we’ll look again.'}
        </ThemedText>
      </View>
      {matches.length === 0 && (
        <TextButton label="Add ingredients" onPress={() => router.dismissTo('/kitchen')} />
      )}
      {matches.map(({ recipe, needed, missing }) => (
        <View key={recipe.id}>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setTicked(recipe.id, getTickedFromKitchen(recipe, have));
              router.push(`/recipe/${recipe.id}?from=kitchen`);
            }}
            style={({ pressed }) => [
              styles.row,
              { borderBottomColor: theme.lineSubtle },
              pressed && styles.pressed,
            ]}>
            <Image source={recipe.photo} style={styles.photo} />
            <View style={styles.text}>
              <ThemedText type="labelL" themeColor="textInk" style={styles.name}>
                {recipe.name}
              </ThemedText>
              <ThemedText type="bodyM" themeColor="textMuted">
                You have {needed - missing.length} of {needed}
              </ThemedText>
              <View style={styles.meter}>
                {Array.from({ length: needed }, (_, index) => (
                  <View
                    key={index}
                    style={[
                      styles.segment,
                      {
                        backgroundColor:
                          index < needed - missing.length ? theme.brandPrimary : theme.bgMint,
                      },
                    ]}
                  />
                ))}
              </View>
              <ThemedText type="labelM" themeColor="textInk">
                {missing.length === 0
                  ? 'You have everything'
                  : `Still needs ${missing
                      .map((item) => (item.food ? getFood(item.food).name : item.name).toLowerCase())
                      .join(', ')}`}
              </ThemedText>
            </View>
          </Pressable>
          <View style={styles.save}>
            <SaveButton recipeId={recipe.id} name={recipe.name} />
          </View>
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    ...column,
    paddingTop: 8,
    paddingHorizontal: 24,
  },
  content: {
    gap: 19,
  },
  title: {
    gap: 10,
    paddingBottom: 3,
  },
  row: {
    flexDirection: 'row',
    gap: 16,
    paddingBottom: 20,
    borderBottomWidth: 1,
  },
  photo: {
    width: 112,
    height: 132,
    borderRadius: 18,
  },
  // On the photo, 8pt from its top right corner.
  save: {
    position: 'absolute',
    top: 8,
    left: 68,
  },
  text: {
    flex: 1,
    gap: 6,
    paddingTop: 8,
  },
  name: {
    minHeight: 40,
  },
  meter: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: 10,
  },
  segment: {
    flex: 1,
    height: 8,
    borderRadius: 4,
  },
  pressed: {
    opacity: 0.7,
  },
});

import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { BackButton } from '@/components/back-button';
import { ChipGroup } from '@/components/chip-group';
import { Screen } from '@/components/screen';
import { SignOutButton } from '@/components/sign-out-button';
import { ThemedText } from '@/components/themed-text';
import { ListRow } from '@/components/ui/list-row';
import { PrimaryButton } from '@/components/ui/primary-button';
import { Slider } from '@/components/ui/slider';
import { toggle, useOnboarding } from '@/hooks/use-onboarding';
import { getNutritionView } from '@/hooks/use-week';
import { finishAnswers, getAnswers } from '@/lib/onboarding-answers';

const noRestrictions = 'No restrictions';
const diets = ['Vegetarian', 'Vegan', 'Gluten free', 'Dairy free'];
const cuisines = ['Mediterranean', 'Mexican', 'Thai', 'Indian', 'Japanese', 'Italian'];
const moreCuisines = ['American', 'Chinese', 'French', 'Greek', 'Korean', 'Middle Eastern', 'Vietnamese'];
const more = '+ More';

const sliders = [
  { key: 'calories', label: 'Calories', unit: 'kcal', min: 1000, max: 2600, step: 50, color: 'brandPine' },
  { key: 'protein', label: 'Protein', unit: 'g', min: 40, max: 180, step: 5, color: 'macroProtein' },
  { key: 'carbs', label: 'Carbs', unit: 'g', min: 50, max: 330, step: 5, color: 'macroCarbs' },
  { key: 'fat', label: 'Fat', unit: 'g', min: 20, max: 125, step: 5, color: 'macroFat' },
] as const;

/** The usual options, plus picked ones that are not in the list. */
const withPicked = (options: string[], picked: string[]) => [
  ...options,
  ...picked.filter((item) => !options.includes(item)),
];

export default function PlanPreferencesScreen() {
  const { answers, update } = useOnboarding();
  const [showsMore, setShowsMore] = useState(false);
  const { showNumbers, goals } = getNutritionView(answers);

  // Changes count right away, so they go to the account even when leaving with the back button.
  useEffect(() => {
    const before = getAnswers();
    return () => {
      if (getAnswers() !== before) void finishAnswers();
    };
  }, []);

  const setGoals = (changes: Partial<typeof goals>) => {
    const next = { ...goals, ...changes };
    update({
      nutrition: 'targets',
      targets: {
        calories: String(next.calories),
        protein: String(next.protein),
        carbs: String(next.carbs),
        fat: String(next.fat),
      },
      comfort: { ...answers.comfort, hideCalories: false },
    });
  };

  const handleCuisine = (cuisine: string) => {
    if (cuisine === more) setShowsMore(true);
    else update({ cuisines: toggle(answers.cuisines, cuisine) });
  };

  return (
    <Screen
      header={
        <View style={styles.header}>
          <BackButton fallback="/week" />
        </View>
      }
      contentStyle={styles.content}
      footer={
        <PrimaryButton
          label="Plan my 21 meals"
          onPress={() => {
            void finishAnswers();
            router.push('/onboarding/generating');
          }}
        />
      }>
      <View style={styles.title}>
        <ThemedText type="displayXL" themeColor="textHeading" accessibilityRole="header">
          Plan your week
        </ThemedText>
        <ThemedText type="bodyL" themeColor="textMuted">
          Tell us once. Change it whenever life does.
        </ThemedText>
      </View>

      <View style={styles.group}>
        <ChipGroup
          title="Dietary needs"
          titleColor="textHeading"
          options={[noRestrictions, ...withPicked(diets, answers.diets)]}
          selected={answers.diets.length === 0 ? noRestrictions : answers.diets}
          onPress={(diet) =>
            update({ diets: diet === noRestrictions ? [] : toggle(answers.diets, diet) })
          }
        />
      </View>

      <View style={styles.group}>
        <ChipGroup
          title="Cuisines"
          titleColor="textHeading"
          options={
            showsMore
              ? withPicked([...cuisines, ...moreCuisines], answers.cuisines)
              : [...withPicked(cuisines, answers.cuisines), more]
          }
          selected={answers.cuisines}
          onPress={handleCuisine}
        />
      </View>

      <View style={styles.targets}>
        <ThemedText type="titleM" themeColor="textHeading" accessibilityRole="header">
          Daily targets
        </ThemedText>
        {showNumbers ? (
          sliders.map(({ key, ...slider }) => (
            <Slider
              key={key}
              {...slider}
              value={goals[key]}
              onChange={(value) => setGoals({ [key]: value })}
            />
          ))
        ) : (
          <ListRow
            title="Balanced, no numbers"
            detail="Calories and macros are hidden"
            action="Set targets"
            onPress={() => setGoals({})}
          />
        )}
      </View>

      {/* TODO: Move to the profile screen (U1 in Figma) once it exists. */}
      <SignOutButton />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    paddingHorizontal: 24,
  },
  content: {
    gap: 24,
  },
  title: {
    gap: 4,
  },
  group: {
    gap: 12,
  },
  targets: {
    gap: 14,
  },
});

import { router } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { BackButton } from '@/components/back-button';
import { ChipGroup } from '@/components/chip-group';
import { formatDates } from '@/components/date-field';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { ListRow } from '@/components/ui/list-row';
import { PrimaryButton } from '@/components/ui/primary-button';
import { Slider } from '@/components/ui/slider';
import { useHousehold } from '@/hooks/use-household';
import { toggle, useOnboarding } from '@/hooks/use-onboarding';
import { getNutritionView, useWeek } from '@/hooks/use-week';
import { dietNames, toggleDiet } from '@/lib/diets';
import { joinNames } from '@/lib/allergens';
import { joinPeople } from '@/lib/everyone';
import { finishAnswers, getAnswers } from '@/lib/onboarding-answers';
import { planner } from '@/lib/planner';
import { getMealKeys, plural } from '@/lib/week';

const noRestrictions = 'No restrictions';
const cuisines = ['Mediterranean', 'Mexican', 'Thai', 'Indian', 'Japanese', 'Italian'];
const more = '+ More';

const sliders = [
  { key: 'calories', label: 'Calories', unit: 'cal', min: 1000, max: 2600, step: 50, color: 'brandPine' },
  { key: 'protein', label: 'Protein', unit: 'g', min: 40, max: 180, step: 5, color: 'macroProtein' },
  { key: 'carbs', label: 'Carbs', unit: 'g', min: 50, max: 330, step: 5, color: 'macroCarbs' },
  { key: 'fat', label: 'Fat', unit: 'g', min: 20, max: 125, step: 5, color: 'macroFat' },
] as const;

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const joinWeekdays = (days: string[]) => days.map((day) => day.slice(0, 3)).join(' and ');

/** The usual options, plus picked ones that are not in the list. */
const withPicked = (options: string[], picked: string[]) => [
  ...options,
  ...picked.filter((item) => !options.includes(item)),
];

export default function PlanPreferencesScreen() {
  const { answers, update } = useOnboarding();
  const { planned, locked } = useWeek();
  const { prep, holiday } = planner.useValue();
  const { people } = useHousehold();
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
    if (cuisine === more) router.push('/plan/cuisines?all=1');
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
          label={`Plan my ${plural(getMealKeys(answers.mealTypes).length, 'meal')}`}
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
          options={[noRestrictions, ...dietNames]}
          selected={answers.diets.length === 0 ? noRestrictions : answers.diets}
          onPress={(diet) =>
            update({ diets: diet === noRestrictions ? [] : toggleDiet(answers.diets, diet) })
          }
        />
      </View>

      <View style={styles.group}>
        <ChipGroup
          title="Cuisines"
          titleColor="textHeading"
          options={[...withPicked(cuisines, answers.cuisines), more]}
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

      <View style={styles.group}>
        <ThemedText type="titleM" themeColor="textHeading" accessibilityRole="header">
          More ways to plan
        </ThemedText>
        <ListRow
          title="Household"
          detail={
            people.length > 0
              ? `You and ${joinPeople(people.map(({ name }) => name))}`
              : 'Plan around everyone’s allergies'
          }
          action={people.length > 0 ? 'Edit' : 'Set up'}
          onPress={() => router.push('/household')}
        />
        <ListRow
          title="Meals to plan"
          detail={capitalize(joinNames(answers.mealTypes))}
          action="Edit"
          onPress={() => router.push('/plan/meals')}
        />
        <ListRow
          title="Never use these"
          detail="Block an ingredient by name"
          action="Edit"
          onPress={() => router.push('/plan/never-use')}
        />
        {(answers.fodmap || answers.neverInclude.includes('FODMAPs')) && (
          <ListRow
            title="Low FODMAP"
            detail="Set the phase you’re in"
            action="Edit"
            onPress={() => router.push('/plan/low-fodmap')}
          />
        )}
        {planned && (
          <ListRow
            title="Keep what you love"
            detail={
              locked.length > 0
                ? `${plural(locked.length, 'meal')} locked`
                : 'Lock meals before you plan again'
            }
            action="Open"
            onPress={() => router.push('/plan/lock')}
          />
        )}
        <ListRow
          title="Meal prep"
          detail={prep ? `On ${joinWeekdays(prep.days)}` : 'Cook once or twice a week'}
          action={prep ? 'Edit' : 'Set up'}
          onPress={() => router.push('/plan/prep')}
        />
        <ListRow
          title="Holiday mode"
          detail={holiday ? formatDates(holiday.start, holiday.end) : 'Hosting, away or an easy week'}
          action={holiday ? 'Edit' : 'Set up'}
          onPress={() => router.push('/plan/holiday')}
        />
      </View>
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

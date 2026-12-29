import { router } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { OnboardingScreen } from '@/components/onboarding-screen';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { PrimaryButton } from '@/components/ui/primary-button';
import { useOnboarding } from '@/hooks/use-onboarding';
import { useTheme } from '@/hooks/use-theme';
import { finishAnswers, type OnboardingAnswers } from '@/lib/onboarding-answers';

function describeHousehold({ household, familyServings, kids }: OnboardingAnswers) {
  const people = {
    solo: 'One person',
    partner: 'Two people',
    family: `Family of ${familyServings}`,
    varies: 'Changes meal by meal',
  }[household];
  if (kids === 'No') return people;
  return `${people}, kids ${kids.replace('Yes, ', '')}`;
}

/** "Mushrooms, cilantro". Names with other capitals, such as FODMAPs, stay as they are. */
function describeList(items: string[]) {
  if (items.length === 0) return 'Nothing';
  return items
    .map((item, index) =>
      index === 0 || /[A-Z]/.test(item.slice(1)) ? item : item.toLowerCase()
    )
    .join(', ');
}

function describeNutrition({ nutrition, targets }: OnboardingAnswers) {
  if (nutrition === 'balanced') return 'Balanced, no numbers';
  if (nutrition === 'protein') return 'Higher protein';
  const parts = [`${Number(targets.calories).toLocaleString('en-US')} kcal`];
  if (targets.protein) parts.push(`${Number(targets.protein)} g protein`);
  if (targets.carbs) parts.push(`${Number(targets.carbs)} g carbs`);
  if (targets.fat) parts.push(`${Number(targets.fat)} g fat`);
  return parts.join(', ');
}

export default function ReviewScreen() {
  const theme = useTheme();
  const { answers } = useOnboarding();

  const rows = [
    { screen: 'household', label: 'Cooking for', value: describeHousehold(answers) },
    { screen: 'diet', label: 'Diet', value: answers.diets.join(', ') || 'No restrictions' },
    { screen: 'allergies', label: 'Never include', value: describeList(answers.neverInclude) },
    { screen: 'avoid', label: 'Skip when possible', value: describeList(answers.avoid) },
    { screen: 'cooking', label: 'Weeknight time', value: answers.weeknightTime },
    { screen: 'nutrition', label: 'Nutrition', value: describeNutrition(answers) },
  ] as const;

  // TODO: Go to the generating screen once it exists.
  const handleGenerate = () => {
    finishAnswers();
    if (router.canDismiss()) router.dismissAll();
    router.replace('/home');
  };

  return (
    <OnboardingScreen
      step={8}
      title="Look right?"
      description="Tap anything you’d like to change."
      footer={<PrimaryButton label="Generate my week" onPress={handleGenerate} />}>
      <ThemedView type="bgSurface" style={[styles.summary, { borderColor: theme.lineSubtle }]}>
        {rows.map(({ screen, label, value }) => (
          <Pressable
            key={screen}
            accessibilityRole="button"
            accessibilityHint="Opens this question so you can change it"
            onPress={() => router.push(`/onboarding/${screen}?edit=1`)}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
            <ThemedText type="caption" themeColor="textMuted">
              {label}
            </ThemedText>
            <ThemedText type="labelL" themeColor="textInk">
              {value}
            </ThemedText>
          </Pressable>
        ))}
      </ThemedView>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  summary: {
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderWidth: 1,
    borderRadius: 16,
  },
  row: {
    gap: 2,
    paddingVertical: 12,
  },
  pressed: {
    opacity: 0.7,
  },
});

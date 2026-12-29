import { StyleSheet, View } from 'react-native';

import { OnboardingScreen } from '@/components/onboarding-screen';
import { OptionRow } from '@/components/ui/option-row';
import { PrimaryButton } from '@/components/ui/primary-button';
import { toggle, useOnboarding, useOnboardingNext } from '@/hooks/use-onboarding';

const diets = [
  { title: 'Vegetarian', detail: 'No meat or fish' },
  { title: 'Vegan', detail: 'No animal products' },
  { title: 'Pescatarian', detail: 'Fish, but no meat' },
  { title: 'Halal', detail: 'Halal ingredients only' },
  { title: 'Kosher', detail: 'Kosher ingredients and pairings' },
];

export default function DietScreen() {
  const { answers, update } = useOnboarding();
  const handleContinue = useOnboardingNext('/onboarding/allergies');

  return (
    <OnboardingScreen
      step={2}
      title="How do you eat?"
      description="Pick all that apply. We’ll only show recipes that fit."
      footer={<PrimaryButton label="Continue" onPress={handleContinue} />}>
      <View style={styles.options}>
        <OptionRow
          title="No restrictions"
          detail="Show everything"
          selected={answers.diets.length === 0}
          onPress={() => update({ diets: [] })}
        />
        {diets.map(({ title, detail }) => (
          <OptionRow
            key={title}
            title={title}
            detail={detail}
            selected={answers.diets.includes(title)}
            onPress={() => update({ diets: toggle(answers.diets, title) })}
          />
        ))}
      </View>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  options: {
    gap: 8,
  },
});

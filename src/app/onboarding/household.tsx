import { StyleSheet, View } from 'react-native';

import { ChipGroup } from '@/components/chip-group';
import { OnboardingScreen } from '@/components/onboarding-screen';
import { OptionRow } from '@/components/ui/option-row';
import { PrimaryButton } from '@/components/ui/primary-button';
import { useOnboarding, useOnboardingNext } from '@/hooks/use-onboarding';

const households = [
  { id: 'solo', title: 'Just me', detail: '1 serving per meal' },
  { id: 'partner', title: 'Me and a partner', detail: '2 servings per meal' },
  { id: 'family', title: 'Family', detail: '3 to 6 servings, set the number next' },
  { id: 'varies', title: 'Roommates or it changes', detail: 'Choose servings meal by meal' },
] as const;

export default function HouseholdScreen() {
  const { answers, update } = useOnboarding();
  const handleContinue = useOnboardingNext('/onboarding/diet');

  return (
    <OnboardingScreen
      step={1}
      title="Who’s at the table?"
      description="So portions and groceries come out right."
      footer={<PrimaryButton label="Continue" onPress={handleContinue} />}>
      <View accessibilityRole="radiogroup" style={styles.options}>
        {households.map(({ id, title, detail }) => (
          <OptionRow
            key={id}
            role="radio"
            title={title}
            detail={detail}
            selected={answers.household === id}
            onPress={() => update({ household: id })}
          />
        ))}
      </View>
      {answers.household === 'family' && (
        <ChipGroup
          title="How many servings?"
          options={['3', '4', '5', '6']}
          selected={answers.familyServings}
          onPress={(familyServings) => update({ familyServings })}
        />
      )}
      <ChipGroup
        title="Cooking for kids?"
        options={['No', 'Yes, under 4', 'Yes, 4 and up']}
        selected={answers.kids}
        onPress={(kids) => update({ kids })}
      />
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  options: {
    gap: 8,
  },
});

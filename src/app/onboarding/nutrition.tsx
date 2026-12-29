import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { OnboardingScreen } from '@/components/onboarding-screen';
import { Banner } from '@/components/ui/banner';
import { OptionRow } from '@/components/ui/option-row';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextField } from '@/components/ui/text-field';
import { useOnboarding, useOnboardingNext } from '@/hooks/use-onboarding';

const goals = [
  {
    id: 'balanced',
    title: 'Balanced, no numbers',
    detail: 'Good variety, with calories and macros hidden',
  },
  { id: 'targets', title: 'Set my own targets', detail: 'Enter daily calories and macros' },
  { id: 'protein', title: 'Higher protein', detail: 'Favor protein-rich meals' },
] as const;

const macros = [
  { id: 'protein', label: 'Protein (g)' },
  { id: 'carbs', label: 'Carbs (g)' },
  { id: 'fat', label: 'Fat (g)' },
] as const;

export default function NutritionScreen() {
  const { answers, update } = useOnboarding();
  const goNext = useOnboardingNext('/onboarding/comfort');
  const [showError, setShowError] = useState(false);

  const { nutrition, targets } = answers;
  const needsCalories = nutrition === 'targets' && !(Number(targets.calories) > 0);

  const handleTarget = (id: keyof typeof targets, text: string) =>
    update({ targets: { ...targets, [id]: text.replace(/\D/g, '') } });

  const handleContinue = () => {
    setShowError(needsCalories);
    if (!needsCalories) goNext();
  };

  return (
    <OnboardingScreen
      step={6}
      title="Want nutrition goals?"
      description="Totally optional. Food can just be food."
      footer={<PrimaryButton label="Continue" onPress={handleContinue} />}>
      <View accessibilityRole="radiogroup" style={styles.options}>
        {goals.map(({ id, title, detail }) => (
          <OptionRow
            key={id}
            role="radio"
            title={title}
            detail={detail}
            selected={nutrition === id}
            onPress={() => update({ nutrition: id })}
          />
        ))}
      </View>
      {nutrition === 'targets' && (
        <>
          <TextField
            label="Daily calories"
            error={showError && needsCalories ? 'Enter your daily calories' : undefined}
            value={targets.calories}
            onChangeText={(text) => handleTarget('calories', text)}
            keyboardType="number-pad"
            maxLength={5}
          />
          <View style={styles.macros}>
            {macros.map(({ id, label }) => (
              <View key={id} style={styles.macro}>
                <TextField
                  label={label}
                  help="Optional"
                  value={targets[id]}
                  onChangeText={(text) => handleTarget(id, text)}
                  keyboardType="number-pad"
                  maxLength={4}
                />
              </View>
            ))}
          </View>
        </>
      )}
      <Banner
        title="Medical diets"
        body="Following targets from your care team? Enter theirs. OptiMeal doesn’t give medical advice."
      />
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  options: {
    gap: 8,
  },
  macros: {
    flexDirection: 'row',
    gap: 8,
  },
  macro: {
    flex: 1,
  },
});

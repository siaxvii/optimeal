import { ChipGroup } from '@/components/chip-group';
import { OnboardingScreen } from '@/components/onboarding-screen';
import { PrimaryButton } from '@/components/ui/primary-button';
import { ToggleRow } from '@/components/ui/toggle-row';
import { useOnboarding, useOnboardingNext } from '@/hooks/use-onboarding';
import { usePhoneComfort } from '@/hooks/use-phone-comfort';

const settings = [
  { id: 'largerText', title: 'Larger text', detail: 'Bigger type and simpler layouts' },
  { id: 'higherContrast', title: 'Higher contrast', detail: 'Stronger colors and borders' },
  { id: 'reduceMotion', title: 'Reduce motion', detail: 'Fewer animations' },
  { id: 'readAloud', title: 'Read steps aloud', detail: 'Hands full? Cook by voice' },
  { id: 'hideCalories', title: 'Hide calories', detail: 'Remove calorie counts everywhere' },
] as const;

// TODO: Apply these settings across the app. For now they are only remembered.
export default function ComfortScreen() {
  const { answers, update } = useOnboarding();
  const handleContinue = useOnboardingNext('/onboarding/review');
  const phone = usePhoneComfort();

  const { comfort } = answers;
  const current = {
    ...phone,
    readAloud: false,
    // "Balanced, no numbers" already promises hidden calories.
    hideCalories: answers.nutrition === 'balanced',
  };

  return (
    <OnboardingScreen
      step={7}
      title="Make it comfortable"
      description="These match your phone settings until you change them."
      footer={<PrimaryButton label="Continue" onPress={handleContinue} />}>
      {settings.map(({ id, title, detail }) => (
        <ToggleRow
          key={id}
          title={title}
          detail={detail}
          on={comfort[id] ?? current[id]}
          onChange={(on) => update({ comfort: { ...comfort, [id]: on } })}
        />
      ))}
      <ChipGroup
        title="Units"
        options={['US', 'Metric']}
        selected={answers.units}
        onPress={(units) => update({ units })}
      />
    </OnboardingScreen>
  );
}

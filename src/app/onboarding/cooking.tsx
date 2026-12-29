import { ChipGroup } from '@/components/chip-group';
import { OnboardingScreen } from '@/components/onboarding-screen';
import { PrimaryButton } from '@/components/ui/primary-button';
import { toggle, useOnboarding, useOnboardingNext } from '@/hooks/use-onboarding';

export default function CookingScreen() {
  const { answers, update } = useOnboarding();
  const handleContinue = useOnboardingNext('/onboarding/nutrition');

  return (
    <OnboardingScreen
      step={5}
      title="How do you like to cook?"
      footer={<PrimaryButton label="Continue" onPress={handleContinue} />}>
      <ChipGroup
        title="Time on a busy night"
        options={['15 min', '30 min', '45 min', 'An hour or more']}
        selected={answers.weeknightTime}
        onPress={(weeknightTime) => update({ weeknightTime })}
      />
      <ChipGroup
        title="Comfort in the kitchen"
        options={['Still learning', 'Comfortable', 'Confident']}
        selected={answers.skill}
        onPress={(skill) => update({ skill })}
      />
      <ChipGroup
        title="In your kitchen"
        options={['Stovetop', 'Oven', 'Microwave', 'Air fryer', 'Slow cooker', 'Blender']}
        selected={answers.equipment}
        onPress={(item) => update({ equipment: toggle(answers.equipment, item) })}
      />
      <ChipGroup
        title="Favorite cuisines"
        options={['Mediterranean', 'Mexican', 'Japanese', 'Indian', 'Thai', 'Italian']}
        selected={answers.cuisines}
        onPress={(item) => update({ cuisines: toggle(answers.cuisines, item) })}
      />
    </OnboardingScreen>
  );
}

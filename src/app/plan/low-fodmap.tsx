import { router } from 'expo-router';
import { useState } from 'react';

import { DateField } from '@/components/date-field';
import { RadioRows } from '@/components/radio-rows';
import { TitledScreen } from '@/components/titled-screen';
import { Banner } from '@/components/ui/banner';
import { PrimaryButton } from '@/components/ui/primary-button';
import { useOnboarding } from '@/hooks/use-onboarding';
import { useToday } from '@/hooks/use-week';
import { goBack } from '@/lib/navigation';
import { finishAnswers } from '@/lib/onboarding-answers';
import { addDays } from '@/lib/week';

const phases = [
  { value: 'low', title: 'Low FODMAP phase', detail: 'Usually 2 to 6 weeks' },
  { value: 'reintroduction', title: 'Reintroduction', detail: 'Test one food group at a time' },
  { value: 'own', title: 'My own list', detail: 'Avoid only your triggers' },
] as const;

const notes = {
  low: { title: 'Work with a dietitian', body: 'OptiMeal filters recipes. It isn’t medical advice.' },
  reintroduction: {
    title: 'Recipes stay low FODMAP',
    body: 'Add the food you’re testing yourself, with help from a dietitian.',
  },
  own: {
    title: 'You pick what to avoid',
    body: 'We stop filtering all FODMAPs. Next, choose the ingredients that trigger you.',
  },
};

export default function LowFodmapScreen() {
  const { answers, update } = useOnboarding();
  const today = useToday();
  const [phase, setPhase] = useState(answers.fodmap?.phase ?? 'low');
  // A date that has passed was already checked in on.
  const saved = answers.fodmap?.ends;
  const [ends, setEnds] = useState(saved && saved > today ? saved : undefined);

  const handleSave = () => {
    const others = answers.neverInclude.filter((item) => item !== 'FODMAPs');
    update({
      fodmap: { phase, ends: phase === 'own' ? undefined : ends },
      neverInclude: phase === 'own' ? others : [...others, 'FODMAPs'],
    });
    void finishAnswers();
    if (phase === 'own') router.replace('/plan/never-use');
    else goBack('/plan-preferences');
  };

  return (
    <TitledScreen
      gap={10}
      title="Low FODMAP"
      subtitle="A short-term diet for IBS, done in three phases."
      subtitleType="bodyM"
      footer={<PrimaryButton label="Save" onPress={handleSave} />}>
      <RadioRows gap={10} options={phases} value={phase} onChange={setPhase} />
      {phase !== 'own' && (
        <DateField
          label="Phase ends"
          help="We’ll remind you to check in"
          start={ends}
          end={null}
          min={addDays(today, 1)}
          onChange={setEnds}
        />
      )}
      <Banner {...notes[phase]} />
    </TitledScreen>
  );
}

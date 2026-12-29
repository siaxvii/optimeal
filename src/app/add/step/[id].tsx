import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { ChipGroup } from '@/components/chip-group';
import { PhotoField } from '@/components/photo-field';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { TextField } from '@/components/ui/text-field';
import { useEditing } from '@/hooks/use-editing';
import { toggle } from '@/hooks/use-onboarding';
import {
  createStep,
  updateEditing,
  type DraftRecipe,
  type DraftStep,
} from '@/lib/cookbook';
import { goBack } from '@/lib/navigation';
import { formatMinutes } from '@/lib/recipe-text';

const none = 'None';
const custom = 'Custom';
const presets = [5, 10, 20];

type StepFormProps = { draft: DraftRecipe; saved?: DraftStep };

function StepForm({ draft, saved }: StepFormProps) {
  const [step, setStep] = useState(() => saved ?? createStep());
  const [isCustom, setIsCustom] = useState(
    saved?.timer !== undefined && !presets.includes(saved.timer)
  );
  const [error, setError] = useState<string>();
  const change = (changes: Partial<DraftStep>) => setStep({ ...step, ...changes });

  const number = saved
    ? draft.steps.findIndex((item) => item.id === saved.id) + 1
    : draft.steps.length + 1;

  const handleTimer = (label: string) => {
    setIsCustom(label === custom);
    if (label === none) change({ timer: undefined });
    else if (label !== custom) change({ timer: Number.parseInt(label, 10) });
  };

  const handleSave = () => {
    if (!step.title.trim()) {
      setError('Say what to do in this step');
      return;
    }
    updateEditing({
      steps: saved
        ? draft.steps.map((item) => (item.id === step.id ? step : item))
        : [...draft.steps, step],
    });
    goBack('/add/steps');
  };

  const handleDelete = () => {
    goBack('/add/steps');
    updateEditing({ steps: draft.steps.filter((item) => item.id !== step.id) });
  };

  const names = new Map(draft.ingredients.map((item) => [item.name, item.id]));

  return (
    <Screen
      contentStyle={{ gap: 8 }}
      footer={
        <>
          <PrimaryButton label="Save step" onPress={handleSave} />
          <TextButton
            label={saved ? 'Delete step' : 'Cancel'}
            onPress={saved ? handleDelete : () => goBack('/add/steps')}
          />
        </>
      }>
      <ThemedText type="displayL" themeColor="textHeading" accessibilityRole="header">
        Step {number}
      </ThemedText>
      <TextField
        label="What to do"
        placeholder="e.g. Simmer the lentils"
        error={error}
        value={step.title}
        onChangeText={(title) => {
          change({ title });
          setError(undefined);
        }}
      />
      <TextField
        label="Details"
        placeholder="e.g. Add water, lentils and salt. Cover."
        multiline
        value={step.detail}
        onChangeText={(detail) => change({ detail })}
      />
      <PhotoField
        label="+ Add step photo"
        photo={step.photo}
        height={88}
        photoHeight={104}
        onChange={(photo) => change({ photo })}
      />
      <ChipGroup
        title="Timer"
        titleColor="textHeading"
        options={[none, ...presets.map(formatMinutes), custom]}
        selected={isCustom ? custom : step.timer ? formatMinutes(step.timer) : none}
        onPress={handleTimer}
      />
      {isCustom && (
        <TextField
          label="Minutes"
          inputMode="numeric"
          maxLength={4}
          value={step.timer ? String(step.timer) : ''}
          onChangeText={(text) => change({ timer: Number.parseInt(text, 10) || undefined })}
        />
      )}
      {names.size > 0 && (
        <ChipGroup
          title="Used in this step"
          titleColor="textHeading"
          options={[...names.keys()]}
          selected={[...names].filter(([, id]) => step.uses.includes(id)).map(([name]) => name)}
          onPress={(name) => change({ uses: toggle(step.uses, names.get(name) ?? '') })}
        />
      )}
      <TextField
        label="How to tell it’s done"
        help="Optional"
        placeholder="e.g. Lentils are soft"
        value={step.doneWhen}
        onChangeText={(doneWhen) => change({ doneWhen })}
      />
    </Screen>
  );
}

export default function EditStepScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const editing = useEditing();
  if (!editing) return null;

  const saved = editing.steps.find((step) => step.id === id);
  // The key starts a fresh form for each step.
  return <StepForm key={saved?.id ?? 'new'} draft={editing} saved={saved} />;
}

import { router } from 'expo-router';
import type { ReactNode } from 'react';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { PrimaryButton } from '@/components/ui/primary-button';
import { ProgressBar } from '@/components/ui/progress-bar';
import { TextButton } from '@/components/ui/text-button';
import { useEditing } from '@/hooks/use-editing';
import { saveEditing, type DraftRecipe } from '@/lib/cookbook';
import { goBack } from '@/lib/navigation';
import { showNotice } from '@/lib/notice';

const total = 4;

type AddRecipeStepProps = {
  step: number;
  title: string;
  /** Space between the parts, as in Figma. */
  gap?: number;
  next: { label: string; onPress: () => void };
  children: (draft: DraftRecipe) => ReactNode;
};

/** Goes to the cookbook after a recipe or draft was saved. */
export function showInCookbook(message: string) {
  router.dismissTo('/cookbook?tab=My recipes');
  showNotice(message);
}

export function saveDraft() {
  saveEditing(true);
  showInCookbook('Draft saved on this device.');
}

/** Shared layout for the four steps of adding a recipe. */
export function AddRecipeStep({ step, title, gap = 10, next, children }: AddRecipeStepProps) {
  const editing = useEditing();

  if (!editing) return null;

  return (
    <Screen
      contentStyle={{ gap }}
      footer={
        <>
          <PrimaryButton label={next.label} onPress={next.onPress} />
          {step === 1 ? (
            <TextButton label="Save draft" onPress={saveDraft} />
          ) : (
            <TextButton label="Back" onPress={() => goBack('/add/basics')} />
          )}
        </>
      }>
      <ProgressBar step={step} total={total} />
      <ThemedText type="labelM" themeColor="textMuted">
        Step {step} of {total}
      </ThemedText>
      <ThemedText type="displayL" themeColor="textHeading" accessibilityRole="header">
        {title}
      </ThemedText>
      {children(editing)}
    </Screen>
  );
}

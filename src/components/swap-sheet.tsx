import { useState } from 'react';

import { Sheet } from '@/components/sheet';
import { ThemedText } from '@/components/themed-text';
import { OptionRow } from '@/components/ui/option-row';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { useOnboarding } from '@/hooks/use-onboarding';
import { joinNames } from '@/lib/allergens';
import { cooking, setSwap } from '@/lib/cooking';
import type { RecipeIngredient, Swap } from '@/lib/recipe';

type SwapSheetProps = {
  recipeId: string;
  ingredient: RecipeIngredient;
  /** Already checked against what the person avoids. */
  swaps: Swap[];
  onClose: () => void;
};

export function SwapSheet({ recipeId, ingredient, swaps, onClose }: SwapSheetProps) {
  const { neverInclude } = useOnboarding().answers;
  const current = cooking.useValue().swaps[recipeId];
  const [picked, setPicked] = useState(current?.name ?? swaps[0].name);
  const name = ingredient.name.toLowerCase();

  const finish = (swap: Swap | undefined) => {
    setSwap(recipeId, swap);
    onClose();
  };

  return (
    <Sheet
      visible
      title={`Swap ${name}`}
      onClose={onClose}
      footer={
        <>
          <PrimaryButton
            label={`Use ${picked.toLowerCase()}`}
            onPress={() => finish(swaps.find((swap) => swap.name === picked))}
          />
          <TextButton label={`Keep ${name}`} onPress={() => finish(undefined)} />
        </>
      }>
      <ThemedText type="bodyM" themeColor="textMuted">
        {neverInclude.length === 0
          ? 'Got an allergy in the house? Read the labels.'
          : `Checked against what you never eat: ${joinNames(neverInclude)}. Still read the labels.`}
      </ThemedText>
      {swaps.map((swap) => (
        <OptionRow
          key={swap.name}
          role="radio"
          title={swap.name}
          detail={swap.detail}
          selected={swap.name === picked}
          onPress={() => setPicked(swap.name)}
        />
      ))}
    </Sheet>
  );
}

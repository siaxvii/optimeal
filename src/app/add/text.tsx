import { router } from 'expo-router';
import { useState } from 'react';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { TextField } from '@/components/ui/text-field';
import { cookbook, startEditing, toDraft } from '@/lib/cookbook';
import { goBack } from '@/lib/navigation';
import { parseRecipeText } from '@/lib/recipe-text';

// This screen is not in Figma. It follows "Paste a link".
export default function PasteTextScreen() {
  const [text, setText] = useState('');
  const [error, setError] = useState<string>();

  const handleSort = () => {
    const imported = parseRecipeText(text);
    if (imported.ingredients.length === 0 && imported.steps.length === 0) {
      setError('We couldn’t find any ingredients or steps. Paste the whole recipe.');
      return;
    }
    // Keeps the link when it was pasted first and could not be read.
    const { editing } = cookbook.get();
    const fromLink = editing?.source && editing.ingredients.length === 0 ? editing : undefined;
    const draft = toDraft(imported, fromLink?.source);
    startEditing({ ...draft, name: draft.name || (fromLink?.name ?? '') });
    router.push('/add/check');
  };

  return (
    <Screen
      contentStyle={{ gap: 10 }}
      footer={
        <>
          <PrimaryButton label="Sort it out" onPress={handleSort} />
          <TextButton label="Back" onPress={() => goBack('/add')} />
        </>
      }>
      <ThemedText type="displayL" themeColor="textHeading" accessibilityRole="header">
        Paste the text
      </ThemedText>
      <ThemedText type="bodyM" themeColor="textMuted">
        We’ll sort it into ingredients and steps. You check it before saving.
      </ThemedText>
      <TextField
        label="Recipe text"
        error={error}
        placeholder={'Lentil soup\n\nIngredients\n1 cup red lentils\n2 carrots\n\nSteps\nChop the vegetables.'}
        multiline
        autoFocus
        value={text}
        onChangeText={(value) => {
          setText(value);
          setError(undefined);
        }}
      />
    </Screen>
  );
}

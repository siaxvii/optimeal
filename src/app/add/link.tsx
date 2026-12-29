import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Banner } from '@/components/ui/banner';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { TextField } from '@/components/ui/text-field';
import { emptyDraft, startEditing, toDraft } from '@/lib/cookbook';
import { getSiteName, importRecipe, toWebAddress } from '@/lib/import-recipe';

export default function PasteLinkScreen() {
  const [link, setLink] = useState('');
  const [error, setError] = useState<string>();
  const [isLoading, setIsLoading] = useState(false);
  const isOpen = useRef(true);

  useEffect(() => {
    isOpen.current = true;
    return () => {
      isOpen.current = false;
    };
  }, []);

  const handleImport = async () => {
    const url = toWebAddress(link);
    if (!url) {
      setError('Enter a link, such as https://example.com/lentil-soup');
      return;
    }
    setIsLoading(true);
    const source = { url: url.href, site: getSiteName(url) };
    try {
      const imported = await importRecipe(url);
      // Nothing should pop up after the person went back.
      if (!isOpen.current) return;
      startEditing(toDraft(imported, { ...source, author: imported.author }));
      const isComplete = imported.ingredients.length > 0 || imported.steps.length > 0;
      router.push(isComplete ? '/add/check' : '/add/incomplete');
    } catch (reason) {
      console.warn('Could not read the recipe page', reason);
      if (!isOpen.current) return;
      startEditing({ ...emptyDraft(), source });
      router.push('/add/incomplete');
    }
    setIsLoading(false);
  };

  const handleType = () => {
    startEditing(emptyDraft());
    router.push('/add/basics');
  };

  return (
    <Screen
      contentStyle={{ gap: 10 }}
      footer={
        <>
          <PrimaryButton
            label={isLoading ? 'Getting recipe…' : 'Get recipe'}
            disabled={isLoading}
            onPress={handleImport}
          />
          <TextButton label="Type it in instead" onPress={handleType} />
        </>
      }>
      <ThemedText type="displayL" themeColor="textHeading" accessibilityRole="header">
        Paste a link
      </ThemedText>
      <ThemedText type="bodyM" themeColor="textMuted">
        We’ll fill in what we can. You check it before saving.
      </ThemedText>
      <TextField
        label="Recipe link"
        error={error}
        placeholder="https://example.com/lentil-soup"
        inputMode="url"
        autoCapitalize="none"
        autoCorrect={false}
        autoFocus
        returnKeyType="go"
        value={link}
        onChangeText={(text) => {
          setLink(text);
          setError(undefined);
        }}
        onSubmitEditing={handleImport}
      />
      <Banner
        title="Saved for you only"
        body="We keep a link to the original and credit the author."
      />
    </Screen>
  );
}

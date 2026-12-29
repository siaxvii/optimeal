import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { saveDraft, showInCookbook } from '@/components/add-recipe-step';
import { BackButton } from '@/components/back-button';
import { column, Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Banner } from '@/components/ui/banner';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { TextField } from '@/components/ui/text-field';
import { useEditing } from '@/hooks/use-editing';
import { useOnboarding } from '@/hooks/use-onboarding';
import { findAllergens, joinNames } from '@/lib/allergens';
import { getFieldErrors, saveEditing, updateEditing } from '@/lib/cookbook';

/** Shows only what needs another look before the recipe is saved. */
export default function RecipeErrorsScreen() {
  const editing = useEditing();
  const { neverInclude } = useOnboarding().answers;
  // A field stays on the screen after it is fixed, so it does not vanish while typing.
  const [first] = useState(() => editing && getFieldErrors(editing));

  if (!editing) return null;

  const errors = getFieldErrors(editing);
  const names = [...editing.ingredients, ...editing.seasonings].map((item) => item.name);
  const matches = findAllergens(names, neverInclude);
  const allergens = [...new Set(matches.map((match) => match.allergen))];
  const flagged = editing.ingredients.filter((item) =>
    matches.some((match) => match.ingredient === item.name)
  );

  const handleSave = () => {
    if (errors.name || errors.servings) return;
    saveEditing(false);
    showInCookbook('Recipe saved on this device.');
  };

  return (
    <Screen
      header={
        <View style={styles.header}>
          <BackButton fallback="/add/review" />
        </View>
      }
      footer={
        <>
          <PrimaryButton
            label="Save recipe"
            disabled={Boolean(errors.name || errors.servings)}
            onPress={handleSave}
          />
          <TextButton label="Save as draft" onPress={saveDraft} />
        </>
      }>
      <ThemedText type="displayL" themeColor="textHeading" accessibilityRole="header">
        Add a recipe
      </ThemedText>
      {allergens.length > 0 && (
        <Banner
          title="Contains an allergen you avoid"
          body={`You told us you avoid ${joinNames(allergens)}. You can save this, but we’ll keep it out of your plans.`}
        />
      )}
      {(first?.name || errors.name) && (
        <TextField
          label="Recipe name"
          placeholder="Enter a name"
          error={errors.name}
          value={editing.name}
          onChangeText={(name) => updateEditing({ name })}
        />
      )}
      {(first?.servings || errors.servings) && (
        <TextField
          label="Servings"
          inputMode="numeric"
          maxLength={3}
          error={errors.servings}
          value={editing.servings}
          onChangeText={(servings) => updateEditing({ servings })}
        />
      )}
      {flagged.map((item) => (
        <TextField
          key={item.id}
          label={flagged.length === 1 ? 'Ingredients' : item.name}
          editable={false}
          error={`Flagged: ${joinNames(
            matches.filter((match) => match.ingredient === item.name).map((match) => match.allergen)
          )}`}
          value={[item.amount, item.name].filter(Boolean).join(' ')}
        />
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    ...column,
    paddingHorizontal: 24,
  },
});

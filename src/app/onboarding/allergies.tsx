import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { ChipGroup } from '@/components/chip-group';
import { OnboardingScreen } from '@/components/onboarding-screen';
import { ThemedText } from '@/components/themed-text';
import { Banner } from '@/components/ui/banner';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { TextField } from '@/components/ui/text-field';
import { toggle, useOnboarding, useOnboardingNext } from '@/hooks/use-onboarding';

const allergens = [
  'Milk',
  'Eggs',
  'Fish',
  'Shellfish',
  'Tree nuts',
  'Peanuts',
  'Wheat',
  'Soy',
  'Sesame',
];
const intolerances = ['Lactose', 'Gluten', 'FODMAPs'];
const listed = [...allergens, ...intolerances];

export default function AllergiesScreen() {
  const { answers, update } = useOnboarding();
  const goNext = useOnboardingNext('/onboarding/avoid');
  const [isAdding, setIsAdding] = useState(false);
  const [draft, setDraft] = useState('');

  const { neverInclude } = answers;
  const added = neverInclude.filter((item) => !listed.includes(item));

  const handleToggle = (item: string) => update({ neverInclude: toggle(neverInclude, item) });

  const addDraft = () => {
    const name = draft.trim();
    setDraft('');
    if (!name) return;
    // Typing "peanuts" picks the Peanuts chip instead of adding a second one.
    const known = [...listed, ...added].find((item) => item.toLowerCase() === name.toLowerCase());
    const item = known ?? name[0].toUpperCase() + name.slice(1);
    if (!neverInclude.includes(item)) update({ neverInclude: [...neverInclude, item] });
  };

  const handleContinue = () => {
    // An allergy that was typed but not submitted still counts.
    addDraft();
    goNext();
  };

  const handleNone = () => {
    setDraft('');
    update({ neverInclude: [] });
    goNext();
  };

  return (
    <OnboardingScreen
      step={3}
      title="Any allergies or intolerances?"
      description="Recipes that list these will never show up."
      footer={
        <>
          <PrimaryButton label="Continue" onPress={handleContinue} />
          <TextButton label="I have none" onPress={handleNone} />
        </>
      }>
      <ChipGroup
        title="Common allergens"
        options={allergens}
        selected={neverInclude}
        onPress={handleToggle}
      />
      <ChipGroup
        title="Intolerances"
        options={intolerances}
        selected={neverInclude}
        onPress={handleToggle}
      />
      {added.length > 0 && (
        <ChipGroup
          title="Added by you"
          options={added}
          selected={neverInclude}
          onPress={handleToggle}
        />
      )}
      {isAdding ? (
        <TextField
          label="Add another ingredient"
          help="Press return to add it"
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={addDraft}
          submitBehavior="submit"
          returnKeyType="done"
          autoCorrect={false}
          autoFocus
        />
      ) : (
        <Pressable
          accessibilityRole="button"
          hitSlop={12}
          onPress={() => setIsAdding(true)}
          style={({ pressed }) => [styles.add, pressed && styles.pressed]}>
          <ThemedText type="labelL" themeColor="textAccent">
            + Add another ingredient
          </ThemedText>
        </Pressable>
      )}
      <Banner
        title="Still check the label"
        body="Brands change their recipes. We can’t guarantee any product is allergen free."
      />
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  add: {
    alignSelf: 'flex-start',
  },
  pressed: {
    opacity: 0.7,
  },
});

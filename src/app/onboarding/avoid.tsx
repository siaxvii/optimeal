import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ChipGroup } from '@/components/chip-group';
import { OnboardingScreen } from '@/components/onboarding-screen';
import { OptionRow } from '@/components/ui/option-row';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { TextField } from '@/components/ui/text-field';
import { ingredients } from '@/constants/ingredients';
import { toggle, useOnboarding, useOnboardingNext } from '@/hooks/use-onboarding';

const oftenSkipped = ['Cilantro', 'Olives', 'Onion', 'Blue cheese', 'Spicy food', 'Pork'];
const maxResults = 4;

/** Matches from the start of any word. Falls back to what was typed, so anything can be added. */
function search(query: string) {
  const text = query.trim().toLowerCase();
  if (!text) return [];
  const matches = ingredients.filter((name) => ` ${name.toLowerCase()}`.includes(` ${text}`));
  if (matches.length === 0) return [text[0].toUpperCase() + text.slice(1)];
  return matches.slice(0, maxResults);
}

export default function AvoidScreen() {
  const { answers, update } = useOnboarding();
  const goNext = useOnboardingNext('/onboarding/cooking');
  const [query, setQuery] = useState('');

  const { avoid } = answers;
  const results = search(query);
  // Picks made in the search stay visible here after it is cleared.
  const others = avoid.filter((item) => !oftenSkipped.includes(item) && !results.includes(item));

  const handleToggle = (item: string) => update({ avoid: toggle(avoid, item) });

  const handleSkip = () => {
    update({ avoid: [] });
    goNext();
  };

  return (
    <OnboardingScreen
      step={4}
      title="Anything you’d rather skip?"
      description="Not a fan? We’ll leave it out when we can."
      footer={
        <>
          <PrimaryButton label="Continue" onPress={goNext} />
          <TextButton label="Skip" onPress={handleSkip} />
        </>
      }>
      <TextField
        label="Search ingredients"
        help="Tap a result to add it"
        searchIcon
        value={query}
        onChangeText={setQuery}
        returnKeyType="search"
        autoCorrect={false}
      />
      {results.length > 0 && (
        <View style={styles.options}>
          {results.map((item) => {
            const isAdded = avoid.includes(item);
            const detail = avoid.length > 0 ? 'Also skip this' : 'Skip this';
            return (
              <OptionRow
                key={item}
                title={item}
                detail={isAdded ? 'Added' : detail}
                selected={isAdded}
                onPress={() => handleToggle(item)}
              />
            );
          })}
        </View>
      )}
      {others.length > 0 && (
        <ChipGroup title="Added by you" options={others} selected={avoid} onPress={handleToggle} />
      )}
      <ChipGroup
        title="Often skipped"
        options={oftenSkipped}
        selected={avoid}
        onPress={handleToggle}
      />
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  options: {
    gap: 8,
  },
});

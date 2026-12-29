import { useState } from 'react';

import { ThemedText } from '@/components/themed-text';
import { TitledScreen } from '@/components/titled-screen';
import { ListRow } from '@/components/ui/list-row';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextField } from '@/components/ui/text-field';
import { listedAllergens } from '@/constants/allergens';
import { useOnboarding } from '@/hooks/use-onboarding';
import { joinNames } from '@/lib/allergens';
import { goBack } from '@/lib/navigation';
import { finishAnswers } from '@/lib/onboarding-answers';
import { searchIngredients } from '@/lib/search-ingredients';

export default function NeverUseScreen() {
  const { answers, update } = useOnboarding();
  const [blocked, setBlocked] = useState(answers.neverInclude);
  const [avoid, setAvoid] = useState(answers.avoid);
  const [query, setQuery] = useState('');

  const allergies = blocked.filter((item) => listedAllergens.includes(item));
  const own = blocked.filter((item) => !listedAllergens.includes(item));
  const isBlocked = (item: string) =>
    blocked.some((other) => other.toLowerCase() === item.toLowerCase());
  const results = searchIngredients(query).filter((item) => !isBlocked(item));

  const handleBlock = (item: string) => {
    // Typing "peanuts" blocks the allergen, which knows more names than the word itself.
    const known = listedAllergens.find((name) => name.toLowerCase() === item.toLowerCase());
    setBlocked([...blocked, known ?? item]);
    setAvoid(avoid.filter((other) => other !== item));
    setQuery('');
  };

  const handleSave = () => {
    update({ neverInclude: blocked, avoid });
    void finishAnswers();
    goBack('/plan-preferences');
  };

  return (
    <TitledScreen
      gap={10}
      title="Never use these"
      subtitle="Recipes with a blocked ingredient won’t show up."
      subtitleType="bodyM"
      footer={<PrimaryButton label="Save" onPress={handleSave} />}>
      <TextField
        label="Block an ingredient"
        help="Includes common names, such as scallion and green onion"
        searchIcon
        placeholder="Search ingredients"
        autoCorrect={false}
        returnKeyType="search"
        value={query}
        onChangeText={setQuery}
      />
      {results.map((item) => (
        <ListRow
          key={item}
          title={item}
          detail="Never suggest this"
          action="Block"
          onPress={() => handleBlock(item)}
        />
      ))}
      <ThemedText type="titleM" themeColor="textHeading" accessibilityRole="header">
        Blocked
      </ThemedText>
      {allergies.length > 0 && (
        <ThemedText type="bodyM" themeColor="textMuted">
          Your allergies and intolerances are always blocked: {joinNames(allergies)}.
        </ThemedText>
      )}
      {own.map((item) => (
        <ListRow
          key={item}
          title={item}
          detail="Never suggested"
          action="Remove"
          onPress={() => setBlocked(blocked.filter((other) => other !== item))}
        />
      ))}
      {own.length === 0 && allergies.length === 0 && (
        <ThemedText type="bodyM" themeColor="textMuted">
          Nothing yet. Search for an ingredient to block it.
        </ThemedText>
      )}
      {avoid.length > 0 && (
        <ThemedText type="titleM" themeColor="textHeading" accessibilityRole="header">
          Skip when possible
        </ThemedText>
      )}
      {avoid.map((item) => (
        <ListRow
          key={item}
          title={item}
          detail="Used only if nothing else fits"
          action="Block"
          onPress={() => handleBlock(item)}
        />
      ))}
    </TitledScreen>
  );
}

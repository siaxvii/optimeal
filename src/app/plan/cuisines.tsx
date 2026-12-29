import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { ChipGroup } from '@/components/chip-group';
import { ThemedText } from '@/components/themed-text';
import { TitledScreen } from '@/components/titled-screen';
import { ListRow } from '@/components/ui/list-row';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { TextField } from '@/components/ui/text-field';
import { commonCuisines, cuisineRegions } from '@/constants/cuisines';
import { toggle, useOnboarding } from '@/hooks/use-onboarding';
import { goBack } from '@/lib/navigation';
import { finishAnswers } from '@/lib/onboarding-answers';
import { plural } from '@/lib/week';

export default function CuisinesScreen() {
  const { all } = useLocalSearchParams<{ all?: string }>();
  const { answers, update } = useOnboarding();
  const [picked, setPicked] = useState(answers.cuisines);
  const [showsAll, setShowsAll] = useState(all === '1');
  const [query, setQuery] = useState('');
  const [opened, setOpened] = useState(cuisineRegions.slice(0, 2).map(({ title }) => title));

  const text = query.trim().toLowerCase();
  const regions = cuisineRegions
    .map(({ title, cuisines }) => ({
      title,
      cuisines: cuisines.filter((cuisine) => cuisine.toLowerCase().includes(text)),
    }))
    .filter(({ cuisines }) => cuisines.length > 0);

  const handlePress = (cuisine: string) => setPicked(toggle(picked, cuisine));

  const handleSave = () => {
    update({ cuisines: picked });
    void finishAnswers();
    goBack('/plan-preferences');
  };

  return (
    <TitledScreen
      gap={10}
      title={showsAll ? 'All cuisines' : 'Cuisines'}
      subtitle={showsAll ? undefined : 'Pick a few, or leave it open for surprises.'}
      subtitleType="bodyM"
      footer={
        <>
          <PrimaryButton
            label={picked.length > 0 ? `Save ${plural(picked.length, 'cuisine')}` : 'Save, any cuisine'}
            onPress={handleSave}
          />
          {showsAll && <TextButton label="Show fewer" onPress={() => setShowsAll(false)} />}
        </>
      }>
      {showsAll ? (
        <>
          <TextField
            label="Search"
            searchIcon
            placeholder="Try “Ethiopian”"
            autoCorrect={false}
            returnKeyType="search"
            value={query}
            onChangeText={setQuery}
          />
          {regions.map(({ title, cuisines }) => {
            if (text || opened.includes(title)) {
              return (
                <ChipGroup
                  key={title}
                  title={title}
                  titleColor="textHeading"
                  options={cuisines}
                  selected={picked}
                  onPress={handlePress}
                />
              );
            }
            const count = cuisines.filter((cuisine) => picked.includes(cuisine)).length;
            return (
              <ListRow
                key={title}
                title={title}
                detail={count > 0 ? `${count} selected` : 'None selected'}
                action="Show"
                onPress={() => setOpened([...opened, title])}
              />
            );
          })}
          {regions.length === 0 && (
            <ThemedText type="bodyL" themeColor="textMuted">
              We don’t have “{query.trim()}” yet.
            </ThemedText>
          )}
        </>
      ) : (
        <>
          <ChipGroup
            options={[
              ...commonCuisines,
              ...picked.filter((cuisine) => !commonCuisines.includes(cuisine)),
            ]}
            selected={picked}
            onPress={handlePress}
          />
          <TextButton label="Show more cuisines" onPress={() => setShowsAll(true)} />
        </>
      )}
    </TitledScreen>
  );
}

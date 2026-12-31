import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ChipGroup } from '@/components/chip-group';
import { Sheet } from '@/components/sheet';
import { ThemedText } from '@/components/themed-text';
import { Banner } from '@/components/ui/banner';
import { ListRow } from '@/components/ui/list-row';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { TextField } from '@/components/ui/text-field';
import { allergens, listedAllergens } from '@/constants/allergens';
import { useHousehold } from '@/hooks/use-household';
import { toggle, useOnboarding } from '@/hooks/use-onboarding';
import { joinNames } from '@/lib/allergens';
import { createId } from '@/lib/cookbook';
import { toggleDiet } from '@/lib/diets';
import {
  describeNeeds,
  removePerson,
  savePerson,
  toPossessive,
  type Person,
} from '@/lib/household';
import { removeMember } from '@/lib/household-sync';
import { showNotice } from '@/lib/notice';
import { finishAnswers } from '@/lib/onboarding-answers';
import { searchIngredients } from '@/lib/search-ingredients';

const lowFodmap = 'Low FODMAP';
const diets = ['Gluten free', lowFodmap, 'Vegetarian', 'Vegan', 'Halal', 'Kosher'];
const maxNameLength = 40;

/** The usual options, plus picked ones that are not in the list. */
const withPicked = (options: string[], picked: string[]) => [
  ...options,
  ...picked.filter((item) => !options.includes(item)),
];

type PersonSheetProps = {
  /** "me" is you, and "new" adds someone. */
  id: string;
  onClose: () => void;
};

/** What someone can and can't eat. Changes apply when they are saved. */
export function PersonSheet({ id, onClose }: PersonSheetProps) {
  const { answers, update } = useOnboarding();
  const { people, shared, canEdit } = useHousehold();
  const isYou = id === 'me';
  const isNew = id === 'new';

  const [saved] = useState<Person>(() => {
    const empty = { id, name: '', diets: [], neverInclude: [] };
    if (isYou) return { ...empty, diets: answers.diets, neverInclude: answers.neverInclude };
    return people.find((person) => person.id === id) ?? empty;
  });
  const [person, setPerson] = useState(saved);
  const [nameError, setNameError] = useState<string>();
  const [query, setQuery] = useState('');
  // These replace what is in the sheet, because a second sheet can't open on top of it.
  const [view, setView] = useState<'needs' | 'block' | 'remove'>('needs');

  const change = (changes: Partial<Person>) => setPerson({ ...person, ...changes });
  const showNeeds = () => setView('needs');

  const handleRemove = async () => {
    // Notices show under a sheet, so it closes first.
    onClose();
    if (shared?.members.includes(id)) {
      const error = await removeMember(id);
      if (error) {
        showNotice(error);
        return;
      }
    } else {
      removePerson(id);
    }
    showNotice(`${saved.name} is no longer in your household.`);
  };

  if (view === 'remove') {
    return (
      <Sheet
        visible
        grabber
        title={`Remove ${saved.name}?`}
        onClose={showNeeds}
        footer={
          <>
            <PrimaryButton label="Remove from household" onPress={() => void handleRemove()} />
            <TextButton label={`Keep ${saved.name}`} onPress={showNeeds} />
          </>
        }>
        <ThemedText type="bodyL" themeColor="textMuted">
          We stop planning around their allergies, so shared meals can have them again.
        </ThemedText>
      </Sheet>
    );
  }

  // People with an account change their own needs, so nobody else can drop an allergy.
  const hasAccount = shared?.members.includes(id) ?? false;
  if (!isYou && !isNew && (hasAccount || !canEdit)) {
    return (
      <Sheet
        visible
        grabber
        title={`${toPossessive(saved.name)} needs`}
        onClose={onClose}
        footer={
          <>
            <PrimaryButton label="Done" onPress={onClose} />
            {shared?.role === 'owner' && (
              <TextButton label="Remove from household" onPress={() => setView('remove')} />
            )}
          </>
        }>
        <ThemedText type="bodyM" themeColor="textMuted">
          {hasAccount
            ? `${saved.name} keeps these up to date.`
            : 'Only people who can edit the plan can change these.'}
        </ThemedText>
        <ListRow title="Food needs" detail={describeNeeds(saved)} />
        <Banner
          title="Always counted"
          body="Shared meals never have what someone in the household avoids."
        />
      </Sheet>
    );
  }

  const blocked = person.neverInclude.filter((item) => !listedAllergens.includes(item));

  if (view === 'block') {
    const isBlocked = (item: string) =>
      person.neverInclude.some((other) => other.toLowerCase() === item.toLowerCase());
    const handleBlock = (item: string) => {
      // Typing "peanuts" blocks the allergen, which knows more names than the word itself.
      const known = listedAllergens.find((name) => name.toLowerCase() === item.toLowerCase());
      change({ neverInclude: [...person.neverInclude, known ?? item] });
      setQuery('');
    };
    return (
      <Sheet
        visible
        grabber
        title="Never use these"
        onClose={showNeeds}
        footer={<PrimaryButton label="Done" onPress={showNeeds} />}>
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
        {searchIngredients(query)
          .filter((item) => !isBlocked(item))
          .map((item) => (
            <ListRow
              key={item}
              title={item}
              detail="Never suggest this"
              action="Block"
              onPress={() => handleBlock(item)}
            />
          ))}
        {blocked.map((item) => (
          <ListRow
            key={item}
            title={item}
            detail="Never suggested"
            action="Remove"
            onPress={() => change({ neverInclude: toggle(person.neverInclude, item) })}
          />
        ))}
        {blocked.length === 0 && query.trim() === '' && (
          <ThemedText type="bodyM" themeColor="textMuted">
            Nothing yet. Search for an ingredient to block it.
          </ThemedText>
        )}
      </Sheet>
    );
  }

  const isLowFodmap = person.neverInclude.includes('FODMAPs');
  const pickedDiets = [...person.diets, ...(isLowFodmap ? [lowFodmap] : [])];
  const intolerances = person.neverInclude.filter(
    (item) => listedAllergens.includes(item) && item !== 'FODMAPs',
  );

  const handleDiet = (diet: string) => {
    if (diet === lowFodmap) change({ neverInclude: toggle(person.neverInclude, 'FODMAPs') });
    else change({ diets: toggleDiet(person.diets, diet) });
  };

  const handleSave = () => {
    const name = person.name.trim();
    if (isNew && !name) {
      setNameError('Add their name, so you know who it is');
      return;
    }
    if (isYou) {
      update({ diets: person.diets, neverInclude: person.neverInclude });
      void finishAnswers();
    } else {
      savePerson({ ...person, id: isNew ? createId() : id, name });
      if (isNew && answers.household === 'solo') {
        update({ household: 'partner' });
        void finishAnswers();
      }
    }
    onClose();
    showNotice(
      isYou ? 'Saved. Your week fits your needs.' : `Saved. Shared meals now fit ${name} too.`,
    );
  };

  let title = `${toPossessive(saved.name)} needs`;
  let subtitle = `${saved.name} can change these after joining.`;
  if (isYou) {
    title = 'Your needs';
    subtitle = 'These apply to every meal we plan for you.';
  } else if (isNew) {
    title = 'Who’s joining you?';
    subtitle = 'They can change these after joining.';
  }

  return (
    <Sheet
      visible
      grabber
      gap={24}
      title={title}
      onClose={onClose}
      footer={
        <>
          <PrimaryButton label="Save" onPress={handleSave} />
          {!isYou && !isNew && (
            <TextButton label="Remove from household" onPress={() => setView('remove')} />
          )}
        </>
      }>
      <ThemedText type="bodyM" themeColor="textMuted" style={styles.subtitle}>
        {subtitle}
      </ThemedText>
      {isNew && (
        <TextField
          label="Name"
          error={nameError}
          placeholder="First name"
          autoCapitalize="words"
          autoCorrect={false}
          maxLength={maxNameLength}
          value={person.name}
          onChangeText={(name) => {
            setNameError(undefined);
            change({ name });
          }}
        />
      )}
      <View style={styles.section}>
        <ChipGroup
          title="Diet"
          titleType="labelL"
          titleColor="textHeading"
          options={withPicked(diets, pickedDiets)}
          selected={pickedDiets}
          onPress={handleDiet}
        />
      </View>
      <View style={styles.section}>
        <ChipGroup
          title="Allergies"
          titleType="labelL"
          titleColor="textHeading"
          options={withPicked(allergens, intolerances)}
          selected={intolerances}
          onPress={(item) => change({ neverInclude: toggle(person.neverInclude, item) })}
        />
      </View>
      <ListRow
        title="Never use"
        detail={blocked.length > 0 ? joinNames(blocked) : 'Nothing blocked yet'}
        action={blocked.length > 0 ? 'Edit' : 'Add'}
        onPress={() => setView('block')}
      />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 10,
  },
  subtitle: {
    // Closer to the title than the sections are to each other.
    marginTop: -16,
  },
});

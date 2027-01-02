import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ChipGroup } from '@/components/chip-group';
import { Sheet } from '@/components/sheet';
import { ThemedText } from '@/components/themed-text';
import { CheckBox } from '@/components/ui/check-box';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { TextField } from '@/components/ui/text-field';
import { toggle, useOnboarding } from '@/hooks/use-onboarding';
import { useRecipePool, useSources } from '@/hooks/use-recipe';
import { useTheme } from '@/hooks/use-theme';
import { filterRecipes, getRecipeTabs, recipeSearch } from '@/lib/recipe-filters';
import { getInitials, mine, type SourceKind } from '@/lib/sources';
import { plural } from '@/lib/week';

const kinds: Record<string, SourceKind[] | undefined> = {
  All: undefined,
  Websites: ['Website', 'Recipe library'],
  Creators: ['Chef', 'Creator'],
  Mine: ['Added by you'],
};

/** How many are shown before "Show all". Most of the others have a single recipe. */
const firstCount = 20;

/** Such as "18 recipes", or "700+ recipes" for a library. */
const countText = (kind: SourceKind, count: number) =>
  kind === 'Recipe library' && count >= 100
    ? `${Math.floor(count / 100) * 100}+ recipes`
    : plural(count, 'recipe');

/** Lets "natashas" find Natasha’s Kitchen. */
const simplify = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f’']/g, '')
    .toLowerCase();

type SourceSheetProps = { onApply: () => void; onClose: () => void };

/** Picks the websites, creators and libraries to see recipes from. */
export function SourceSheet({ onApply, onClose }: SourceSheetProps) {
  const theme = useTheme();
  const { answers } = useOnboarding();
  const search = recipeSearch.useValue();
  const sources = useSources();
  const [picked, setPicked] = useState(search.sources);
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState('All');
  const [isOpen, setIsOpen] = useState(false);

  const pool = useRecipePool(picked);
  // A tab such as Breakfast can be empty for one website. Then it starts at all of them.
  const tab = getRecipeTabs(pool).includes(search.tab) ? search.tab : 'All';
  const count = filterRecipes(pool, { ...search, tab }).length;

  const text = simplify(query.trim());
  const found = sources.filter(
    (source) =>
      (kinds[kind]?.includes(source.kind) ?? true) && simplify(source.name).includes(text)
  );
  const shown =
    isOpen || text
      ? found
      : found.filter(({ id }, index) => index < firstCount || search.sources.includes(id));

  const handleShow = () => {
    recipeSearch.set({ sources: picked, tab });
    onApply();
    onClose();
  };

  return (
    <Sheet
      visible
      grabber
      title="Where it’s from"
      onClose={onClose}
      footer={
        <>
          <PrimaryButton label={`Show ${plural(count, 'recipe')}`} onPress={handleShow} />
          <TextButton label="Clear sources" onPress={() => setPicked([])} />
        </>
      }>
      {answers.neverInclude.length > 0 && (
        <ThemedText type="bodyM" themeColor="textMuted">
          Your allergies stay filtered out.
        </ThemedText>
      )}
      <TextField
        label="Search sources"
        hideLabel
        searchIcon
        placeholder="Search sites, chefs or creators"
        returnKeyType="search"
        autoCorrect={false}
        value={query}
        onChangeText={setQuery}
      />
      <ChipGroup options={Object.keys(kinds)} selected={kind} onPress={setKind} />
      <View>
        {shown.map((source) => {
          const isPicked = picked.includes(source.id);
          return (
            <Pressable
              key={source.id}
              accessibilityRole="checkbox"
              accessibilityLabel={`${source.name}, ${source.kind}, ${countText(source.kind, source.count)}`}
              aria-checked={isPicked}
              onPress={() => setPicked(toggle(picked, source.id))}
              style={({ pressed }) => [
                styles.row,
                { borderBottomColor: theme.lineSoft },
                pressed && styles.pressed,
              ]}>
              <View style={[styles.avatar, { backgroundColor: theme.bgMint }]}>
                <ThemedText type="labelM" themeColor="textHeading">
                  {source.id === mine.id ? '★' : getInitials(source.name)}
                </ThemedText>
              </View>
              <View style={styles.text}>
                <ThemedText type="labelL" themeColor="textInk">
                  {source.name}
                </ThemedText>
                <ThemedText type="caption" themeColor="textMuted">
                  {source.kind} · {countText(source.kind, source.count)}
                </ThemedText>
              </View>
              <CheckBox checked={isPicked} />
            </Pressable>
          );
        })}
      </View>
      {shown.length < found.length && (
        <TextButton label={`Show all ${found.length} sources`} onPress={() => setIsOpen(true)} />
      )}
      {found.length === 0 && (
        <ThemedText type="bodyM" themeColor="textMuted">
          {kind === 'Mine' && !text
            ? 'Recipes you add to your cookbook show up here.'
            : 'No source with that name.'}
        </ThemedText>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11,
    borderBottomWidth: 1,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    flex: 1,
  },
  pressed: {
    opacity: 0.7,
  },
});

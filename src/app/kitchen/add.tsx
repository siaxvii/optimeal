import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { FoodPhoto } from '@/components/food-photo';
import { ThemedText } from '@/components/themed-text';
import { TitledScreen } from '@/components/titled-screen';
import { TextField } from '@/components/ui/text-field';
import { useTheme } from '@/hooks/use-theme';
import { kitchen } from '@/lib/kitchen';
import { addSearch, getUsualPlace, searchPantry, toPantryId } from '@/lib/pantry';

const maxResults = 8;

export default function AddToPantryScreen() {
  const theme = useTheme();
  const { have } = kitchen.useValue();
  const { query } = addSearch.useValue();
  const typed = query.trim();
  const results = searchPantry(query, maxResults);

  const renderRow = (name: string, detail: string, mark: ReactNode, isAccent = false) => (
    <Pressable
      key={`${isAccent}${name}`}
      accessibilityRole="button"
      accessibilityLabel={isAccent ? `Add ${name} as written` : `${name}, ${detail}`}
      onPress={() => router.push({ pathname: '/kitchen/details', params: { name } })}
      style={({ pressed }) => [
        styles.row,
        { borderBottomColor: theme.lineSoft },
        pressed && styles.pressed,
      ]}>
      {mark}
      <View style={styles.text}>
        <ThemedText type="labelL" themeColor={isAccent ? 'textAccent' : 'textInk'}>
          {isAccent ? `Add “${name}” as written` : name}
        </ThemedText>
        <ThemedText type="caption" themeColor="textMuted">
          {detail}
        </ThemedText>
      </View>
    </Pressable>
  );

  return (
    <TitledScreen back="/shopping" title="Add an item">
      <TextField
        label="Search foods"
        hideLabel
        prominent
        searchIcon
        placeholder="Eggs, rice, olive oil"
        autoFocus
        autoCorrect={false}
        maxLength={60}
        returnKeyType="search"
        value={query}
        onChangeText={(text) => addSearch.set({ query: text })}
      />
      <View>
        {!typed && (
          <ThemedText type="labelM" themeColor="textMuted" accessibilityRole="header">
            People often have
          </ThemedText>
        )}
        {results.map(({ id, name, photo }) =>
          renderRow(
            name,
            have.includes(id)
              ? 'In your kitchen already'
              : `Usually kept in the ${getUsualPlace(name).toLowerCase()}`,
            <FoodPhoto name={name} photo={photo} />
          )
        )}
        {typed !== '' &&
          renderRow(
            typed,
            have.includes(toPantryId(typed)) ? 'In your kitchen already' : 'For anything not listed',
            <FoodPhoto name="+" />,
            true
          )}
      </View>
    </TitledScreen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  pressed: {
    opacity: 0.7,
  },
});

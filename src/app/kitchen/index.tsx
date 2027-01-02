import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { BackButton } from '@/components/back-button';
import { column, Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Icon } from '@/components/ui/icon';
import { TextButton } from '@/components/ui/text-button';
import { shoppingSections } from '@/constants/foods';
import { Typography } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useTopInset } from '@/hooks/use-top-inset';
import { getFridgeItems, kitchen, type FridgeItem } from '@/lib/kitchen';
import { removeFromPantry, tickAtHome } from '@/lib/pantry';

/** How many of the most used ingredients are at the top. */
const popularCount = 10;
/** How many of each aisle are shown before "Show all". */
const sectionCount = 6;
const maxResults = 40;
const visiblePhotos = 4;

type PickRowProps = { item: FridgeItem; selected: boolean; onPress: () => void };

function PickRow({ item: { name, photo }, selected, onPress }: PickRowProps) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={name}
      aria-checked={selected}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <Image source={photo} style={[styles.photo, { backgroundColor: theme.bgMint }]} />
      <View style={[styles.rowText, { borderBottomColor: theme.lineSubtle }]}>
        <ThemedText type={selected ? 'labelL' : 'bodyL'} themeColor="textInk">
          {name}
        </ThemedText>
        <View
          style={[
            styles.toggle,
            { backgroundColor: selected ? theme.brandPrimary : theme.bgMint },
          ]}>
          {selected ? (
            <Icon name="check" size={20} color="textOnDark" />
          ) : (
            <ThemedText type="titleM" themeColor="textHeading">
              +
            </ThemedText>
          )}
        </View>
      </View>
    </Pressable>
  );
}

/** Names that start with the text go first, so "rice" finds rice before licorice. */
function findItems(items: FridgeItem[], text: string) {
  const matches = items.filter(({ name }) => name.toLowerCase().includes(text));
  const starts = ({ name }: FridgeItem) => name.toLowerCase().startsWith(text);
  return [...matches.filter(starts), ...matches.filter((item) => !starts(item))];
}

export default function KitchenScreen() {
  const theme = useTheme();
  const top = useTopInset();
  const { have } = kitchen.useValue();
  const [query, setQuery] = useState('');

  // What was picked before goes first. It stays put while picking, so the rows don't jump.
  const [before] = useState(have);
  const [opened, setOpened] = useState<string[]>([]);

  const items = getFridgeItems();
  const all = [...items.values()];
  const picked = have.flatMap((id) => items.get(id) ?? []);
  const hidden = picked.length - visiblePhotos;

  const text = query.trim().toLowerCase();
  const others = all.filter(({ id }) => !before.includes(id));
  const popular = others.slice(0, popularCount);
  const rest = others.slice(popularCount);
  const groups = text
    ? [{ title: 'Results', items: findItems(all, text).slice(0, maxResults) }]
    : [
        { title: 'In your kitchen', items: before.flatMap((id) => items.get(id) ?? []) },
        { title: 'People often have', items: popular },
        ...shoppingSections.map((title) => ({
          title,
          items: rest.filter(({ section }) => section === title),
        })),
      ].filter((group) => group.items.length > 0);
  const getShown = (group: (typeof groups)[number]) =>
    opened.includes(group.title) || !shoppingSections.some((title) => title === group.title)
      ? group.items
      : group.items.slice(0, sectionCount);

  const toggleFood = (id: string) =>
    have.includes(id) ? removeFromPantry([id]) : tickAtHome([id]);

  return (
    <Screen
      background="bgSurface"
      topInset={false}
      statusBar="light"
      contentStyle={styles.content}
      header={
        <View style={{ backgroundColor: theme.brandPine, paddingTop: top }}>
          <View style={styles.header}>
            <BackButton fallback="/recipes" color="textOnDark" />
            <ThemedText type="displayL" themeColor="textOnDark" accessibilityRole="header">
              Raid your fridge
            </ThemedText>
            <View style={[styles.search, { backgroundColor: theme.bgSurface }]}>
              <Icon name="search" size={20} color="textMuted" />
              <TextInput
                accessibilityLabel="Search ingredients"
                placeholder="Type an ingredient"
                placeholderTextColor={theme.textMuted}
                autoCorrect={false}
                returnKeyType="search"
                value={query}
                onChangeText={setQuery}
                style={[styles.input, { color: theme.textInk }]}
              />
            </View>
          </View>
        </View>
      }
      footerStyle={styles.footer}
      footer={
        picked.length > 0 ? (
          <View style={[styles.basket, { backgroundColor: theme.brandPine }]}>
            <View
              accessible
              accessibilityLabel={`You have ${picked.map(({ name }) => name).join(', ')}`}
              style={styles.basketPhotos}>
              {picked.slice(0, visiblePhotos).map(({ id, photo }, index) => (
                <Image
                  key={id}
                  source={photo}
                  style={[
                    styles.basketPhoto,
                    index > 0 && styles.overlap,
                    { backgroundColor: theme.bgMint, borderColor: theme.brandPine },
                  ]}
                />
              ))}
              {hidden > 0 && (
                <ThemedText type="labelM" themeColor="textOnDark" style={styles.more}>
                  +{hidden}
                </ThemedText>
              )}
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/kitchen/matches')}
              style={({ pressed }) => [
                styles.find,
                { backgroundColor: theme.bgSurface },
                pressed && styles.pressed,
              ]}>
              <ThemedText type="labelL" themeColor="textHeading">
                Find recipes
              </ThemedText>
            </Pressable>
          </View>
        ) : undefined
      }>
      {groups.map((group) => {
        const shown = getShown(group);
        return (
          <View key={group.title}>
            <ThemedText
              type="labelM"
              themeColor="textMuted"
              accessibilityRole="header"
              style={styles.listTitle}>
              {group.title}
            </ThemedText>
            {shown.map((item) => (
              <PickRow
                key={item.id}
                item={item}
                selected={have.includes(item.id)}
                onPress={() => toggleFood(item.id)}
              />
            ))}
            {shown.length < group.items.length && (
              <TextButton
                label={`Show all ${group.items.length}`}
                accessibilityLabel={`Show all ${group.items.length} in ${group.title}`}
                onPress={() => setOpened([...opened, group.title])}
              />
            )}
          </View>
        );
      })}
      {text !== '' && groups[0].items.length === 0 && (
        <ThemedText type="bodyL" themeColor="textMuted">
          None of our recipes use “{query.trim()}” yet.
        </ThemedText>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    ...column,
    paddingTop: 8,
    paddingBottom: 16,
    paddingHorizontal: 24,
  },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 14,
    paddingHorizontal: 14,
    borderRadius: 14,
  },
  input: {
    ...Typography.bodyL,
    flex: 1,
    minWidth: 0,
    paddingVertical: 12,
  },
  content: {
    gap: 0,
  },
  listTitle: {
    marginTop: 20,
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  photo: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  rowText: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 62,
    borderBottomWidth: 1,
  },
  toggle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    paddingHorizontal: 16,
  },
  basket: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 96,
    paddingLeft: 14,
    paddingRight: 16,
    borderRadius: 24,
  },
  basketPhotos: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  basketPhoto: {
    width: 44,
    height: 44,
    borderWidth: 3,
    borderRadius: 22,
  },
  overlap: {
    marginLeft: -14,
  },
  more: {
    marginLeft: 8,
  },
  find: {
    width: 150,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});

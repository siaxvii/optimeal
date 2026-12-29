import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackButton } from '@/components/back-button';
import { column, Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Icon } from '@/components/ui/icon';
import { foodIds, getFood, type FoodId } from '@/constants/foods';
import { Typography } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { kitchen } from '@/lib/kitchen';

// Everyone is assumed to have oil and seasonings, so they are not asked about.
const choices = foodIds.filter((id) => getFood(id).section !== 'Pantry');
const visiblePhotos = 4;

function PickRow({ id, selected, onPress }: { id: FoodId; selected: boolean; onPress: () => void }) {
  const theme = useTheme();
  const { name, photo } = getFood(id);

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

export default function KitchenScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { have } = kitchen.useValue();
  const [query, setQuery] = useState('');

  const text = query.trim().toLowerCase();
  const results = choices.filter((id) => {
    const { name, shopName } = getFood(id);
    return `${name} ${shopName}`.toLowerCase().includes(text);
  });
  const hidden = have.length - visiblePhotos;

  const toggleFood = (id: FoodId) =>
    kitchen.set({ have: have.includes(id) ? have.filter((other) => other !== id) : [...have, id] });

  return (
    <Screen
      background="bgSurface"
      topInset={false}
      statusBar="light"
      contentStyle={styles.content}
      header={
        <View style={{ backgroundColor: theme.brandPine, paddingTop: Math.max(insets.top, 16) }}>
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
        have.length > 0 ? (
          <View style={[styles.basket, { backgroundColor: theme.brandPine }]}>
            <View
              accessible
              accessibilityLabel={`You have ${have.map((id) => getFood(id).name).join(', ')}`}
              style={styles.basketPhotos}>
              {have.slice(0, visiblePhotos).map((id, index) => (
                <Image
                  key={id}
                  source={getFood(id).photo}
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
      <ThemedText type="labelM" themeColor="textMuted" style={styles.listTitle}>
        {text ? 'Results' : 'People often have'}
      </ThemedText>
      {results.map((id) => (
        <PickRow
          key={id}
          id={id}
          selected={have.includes(id)}
          onPress={() => toggleFood(id)}
        />
      ))}
      {results.length === 0 && (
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

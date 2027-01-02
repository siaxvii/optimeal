import { Redirect, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ChipGroup } from '@/components/chip-group';
import { FoodPhoto } from '@/components/food-photo';
import {
  PurchaseCard,
  PurchaseSheet,
  type Purchase,
  type PurchaseField,
} from '@/components/purchase-details';
import { ThemedText } from '@/components/themed-text';
import { TitledScreen } from '@/components/titled-screen';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { useTheme } from '@/hooks/use-theme';
import { goBack, openPantry } from '@/lib/navigation';
import { showNotice } from '@/lib/notice';
import {
  addSearch,
  addToPantry,
  findCatalogItem,
  formatCount,
  getPantryItem,
  getUnit,
  getUsualPlace,
  places,
  toPantryId,
  type Place,
} from '@/lib/pantry';
import { getToday } from '@/lib/week';

const maxCount = 99;

export default function PantryDetailsScreen() {
  const theme = useTheme();
  const { name: typed = '' } = useLocalSearchParams<{ name?: string }>();
  const text = typed.trim();
  const name = text.charAt(0).toUpperCase() + text.slice(1);

  const unit = getUnit(name);
  const [count, setCount] = useState(unit.start);
  const [place, setPlace] = useState<Place>(() => getUsualPlace(name));
  const [purchase, setPurchase] = useState<Purchase>({ bought: getToday() });
  const [field, setField] = useState<PurchaseField>();

  if (!name) return <Redirect href="/kitchen/add" />;

  const id = toPantryId(name);
  const { photo } = getPantryItem(id, {});

  const save = () => {
    addToPantry([
      {
        id,
        // What was typed stays as it was typed.
        name: findCatalogItem(name)?.name === name ? undefined : name,
        amount: formatCount(count, unit),
        left: 'Full',
        place,
        ...purchase,
      },
    ]);
    addSearch.set({ query: '' });
    showNotice(`${name} added to your ${place.toLowerCase()}.`);
  };

  // Eggs go up by half a dozen, but someone can have only two left.
  const isBig = unit.step > 1;
  const less = isBig && count <= unit.step ? count - 1 : count - unit.step;
  const more = isBig && count < unit.step ? count + 1 : count + unit.step;

  const renderStep = (sign: string, label: string, next: number) => {
    const isOff = next <= 0 || next > maxCount;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        disabled={isOff}
        onPress={() => setCount(next)}
        style={({ pressed }) => [
          styles.step,
          { backgroundColor: theme.bgMint },
          (pressed || isOff) && styles.dimmed,
        ]}>
        <ThemedText type="titleM" themeColor="textHeading">
          {sign}
        </ThemedText>
      </Pressable>
    );
  };

  return (
    <TitledScreen
      back="/kitchen/add"
      title="Add an item"
      footer={
        <>
          <PrimaryButton
            label="Add to pantry"
            onPress={() => {
              save();
              openPantry();
            }}
          />
          <TextButton
            label="Save and add another"
            onPress={() => {
              save();
              goBack('/kitchen/add');
            }}
          />
        </>
      }>
      <View style={styles.header}>
        <FoodPhoto name={name} photo={photo} size={64} />
        <View style={styles.name}>
          <ThemedText type="titleM" themeColor="textHeading">
            {name}
          </ThemedText>
          <Pressable
            accessibilityRole="button"
            hitSlop={12}
            onPress={() => goBack('/kitchen/add')}
            style={({ pressed }) => pressed && styles.dimmed}>
            <ThemedText type="labelM" themeColor="textAccent">
              Change item
            </ThemedText>
          </Pressable>
        </View>
      </View>
      <ThemedText type="labelL" themeColor="textInk" accessibilityRole="header">
        How much?
      </ThemedText>
      <View
        style={[
          styles.stepper,
          { backgroundColor: theme.bgSurface, borderColor: theme.lineSubtle },
        ]}>
        {renderStep('−', 'Less', less)}
        <ThemedText
          type="labelL"
          themeColor="textInk"
          accessibilityLiveRegion="polite"
          style={styles.count}>
          {formatCount(count, unit)}
        </ThemedText>
        {renderStep('+', 'More', more)}
      </View>
      <ChipGroup
        titleType="labelL"
        title="Where it’s kept"
        options={places}
        selected={place}
        onPress={(next) => setPlace(next as Place)}
      />
      <PurchaseCard value={purchase} onOpen={setField} />
      <PurchaseSheet
        field={field}
        value={purchase}
        onChange={(changes) => setPurchase({ ...purchase, ...changes })}
        onClose={() => setField(undefined)}
      />
    </TitledScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  name: {
    flex: 1,
    gap: 4,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderWidth: 1,
    borderRadius: 12,
  },
  step: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  count: {
    flex: 1,
    textAlign: 'center',
  },
  dimmed: {
    opacity: 0.5,
  },
});

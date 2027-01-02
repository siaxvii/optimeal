import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ChipGroup } from '@/components/chip-group';
import { FoodPhoto } from '@/components/food-photo';
import {
  getPurchaseTitle,
  PurchaseCard,
  PurchasePicker,
  type PurchaseField,
} from '@/components/purchase-details';
import { Sheet } from '@/components/sheet';
import { ThemedText } from '@/components/themed-text';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { useShoppingList } from '@/hooks/use-shopping-list';
import { kitchen } from '@/lib/kitchen';
import { showNotice } from '@/lib/notice';
import {
  getPantryItem,
  levels,
  places,
  removeFromPantry,
  toPantryId,
  updatePantryItem,
  type Level,
  type PantryDetails,
  type Place,
} from '@/lib/pantry';
import { updateShopping } from '@/lib/shopping';

const out = 'Out';

/** One thing at home: how much is left, and where and when it was bought. */
export function PantryItemSheet({ id, onClose }: { id: string; onClose: () => void }) {
  const { key, sections } = useShoppingList();
  const { details } = kitchen.useValue();
  const [item, setItem] = useState(() => getPantryItem(id, details));
  const [left, setLeft] = useState<Level | typeof out>(item.left);
  /** The calendar or the stores. They take the place of the details, in the same sheet. */
  const [field, setField] = useState<PurchaseField>();
  const change = (changes: Partial<PantryDetails>) => setItem({ ...item, ...changes });

  if (field) {
    const close = () => setField(undefined);
    return (
      <Sheet
        visible
        grabber
        title={getPurchaseTitle(field)}
        onClose={close}
        footer={<TextButton label="Back" onPress={close} />}>
        <PurchasePicker
          field={field}
          value={item}
          onPick={(value) => {
            change({ [field]: value });
            close();
          }}
        />
      </Sheet>
    );
  }

  const save = () => {
    if (left === out) return removeFromPantry([id]);
    const { place, bought, expires, store, amount } = item;
    // Only keeps the name when it is not the usual one.
    updatePantryItem(id, { name: details[id]?.name, amount, left, place, bought, expires, store });
  };

  const handleSave = () => {
    save();
    onClose();
    if (left === out) showNotice('Taken off your kitchen list.');
  };

  const handleAdd = () => {
    save();
    onClose();
    const listed = sections.flatMap((section) => section.items);
    // Something the week needs anyway comes back on the list by itself once it is out.
    const isListed = listed.some(
      (other) =>
        (other.id === id && left === out) ||
        (other.id.startsWith('typed/') && toPantryId(other.name) === id)
    );
    if (!isListed) {
      const typed = { id: `typed/${Date.now()}`, name: item.name, amount: '' };
      updateShopping(key, (state) => ({ typed: [...state.typed, typed] }));
    }
    showNotice('Added to your shopping list.');
  };

  return (
    <Sheet
      visible
      grabber
      // The name is next to the photo, so the sheet needs no title of its own.
      title={item.name}
      hideTitle
      onClose={onClose}
      footer={
        <>
          <PrimaryButton label="Save" onPress={handleSave} />
          <TextButton label="Add to shopping list" onPress={handleAdd} />
        </>
      }>
      <View style={styles.header}>
        <FoodPhoto name={item.name} photo={item.photo} size={64} />
        <View style={styles.name}>
          <ThemedText type="titleM" themeColor="textHeading" accessibilityRole="header">
            {item.name}
          </ThemedText>
          {item.amount ? (
            <ThemedText type="bodyM" themeColor="textMuted">
              {item.amount}
            </ThemedText>
          ) : null}
        </View>
      </View>
      <ChipGroup
        titleType="labelL"
        title="How much is left?"
        options={[...levels, out]}
        selected={left}
        onPress={(level) => setLeft(level as Level | typeof out)}
      />
      <ChipGroup
        titleType="labelL"
        title="Where it’s kept"
        options={places}
        selected={item.place}
        onPress={(place) => change({ place: place as Place })}
      />
      <PurchaseCard value={item} onOpen={setField} />
    </Sheet>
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
    gap: 2,
  },
});

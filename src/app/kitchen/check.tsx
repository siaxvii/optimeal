import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ChipGroup } from '@/components/chip-group';
import { FoodPhoto } from '@/components/food-photo';
import {
  getPurchaseTitle,
  PurchaseCard,
  PurchasePicker,
  PurchaseSheet,
  tripFields,
  type PurchaseField,
} from '@/components/purchase-details';
import { Sheet } from '@/components/sheet';
import { ThemedText } from '@/components/themed-text';
import { TitledScreen } from '@/components/titled-screen';
import { CheckBox } from '@/components/ui/check-box';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { TextField } from '@/components/ui/text-field';
import { useShoppingList } from '@/hooks/use-shopping-list';
import { useTheme } from '@/hooks/use-theme';
import {
  addToPantry,
  getPantryItem,
  getUsualPlace,
  places,
  searchPantry,
  toPantryId,
  type Place,
} from '@/lib/pantry';
import {
  getPicked,
  receiptStore,
  removeReceiptItem,
  updateReceipt,
  updateReceiptItem,
  type ReceiptItem,
} from '@/lib/receipt';
import { updateShopping } from '@/lib/shopping';
import { formatDate } from '@/lib/week';

/** How many items are shown before "Show more". */
const firstCount = 6;
const maxIdeas = 5;

type ItemSheetProps = { item: ReceiptItem; onClose: () => void };

/** Names an item that could not be read, or fixes one that was read wrong. */
function ItemSheet({ item, onClose }: ItemSheetProps) {
  const isNew = item.name === '';
  const [name, setName] = useState(item.name);
  const [amount, setAmount] = useState(item.amount);
  /** Undefined until someone picks one, so it can follow the name. */
  const [place, setPlace] = useState<Place | undefined>(isNew ? undefined : item.place);
  const typed = name.trim();
  const ideas = typed && typed !== item.name ? searchPantry(typed, maxIdeas) : [];

  const handleSave = () => {
    updateReceiptItem(item.key, {
      name: typed.charAt(0).toUpperCase() + typed.slice(1),
      amount: amount.trim(),
      place: place ?? getUsualPlace(typed),
      isPicked: true,
    });
    onClose();
  };

  return (
    <Sheet
      visible
      grabber
      title={isNew ? 'What’s this one?' : 'Fix this item'}
      onClose={onClose}
      footer={
        <>
          <PrimaryButton label="Save" disabled={typed === ''} onPress={handleSave} />
          <TextButton
            label={isNew ? 'It’s not food, skip it' : 'Remove it'}
            onPress={() => {
              removeReceiptItem(item.key);
              onClose();
            }}
          />
        </>
      }>
      <ThemedText type="bodyM" themeColor="textMuted">
        On your receipt: {item.text}
      </ThemedText>
      <TextField
        label="Name"
        placeholder="Greek yogurt"
        autoFocus={isNew}
        maxLength={60}
        returnKeyType="done"
        value={name}
        onChangeText={setName}
      />
      {ideas.length > 0 && (
        <ChipGroup
          options={ideas.map((idea) => idea.name)}
          selected={typed}
          onPress={setName}
        />
      )}
      <TextField
        label="Amount"
        help="You can leave this empty"
        placeholder="32 oz"
        maxLength={30}
        returnKeyType="done"
        value={amount}
        onChangeText={setAmount}
      />
      <ChipGroup
        titleType="labelL"
        title="Where it’s kept"
        options={places}
        selected={place ?? (typed ? getUsualPlace(typed) : '')}
        onPress={(next) => setPlace(next as Place)}
      />
    </Sheet>
  );
}

export default function CheckReceiptScreen() {
  const theme = useTheme();
  const { receipt } = receiptStore.useValue();
  const { key, sections } = useShoppingList();
  const [field, setField] = useState<PurchaseField>();
  const [openKey, setOpenKey] = useState<string>();
  const [expiryKey, setExpiryKey] = useState<string>();
  const [showsAll, setShowsAll] = useState(false);

  if (!receipt) return <Redirect href="/kitchen/scan" />;

  const { items, bought, store } = receipt;
  const named = items.filter((item) => item.name !== '');
  const unnamed = items.filter((item) => item.name === '');
  const shown = showsAll ? named : named.slice(0, firstCount);
  const picked = getPicked(receipt);
  const open = items.find((item) => item.key === openKey);
  const expiring = items.find((item) => item.key === expiryKey);
  const needs = unnamed.length === 1 ? '1 needs a name' : `${unnamed.length} need a name`;

  const handleAdd = () => {
    addToPantry(picked);
    // What was bought is done on the shopping list too.
    const ids = picked.map(({ id }) => id);
    const bagged = sections
      .flatMap((section) => section.items)
      .filter((item) => ids.includes(item.id) || ids.includes(toPantryId(item.name)))
      .map(({ id }) => id);
    let ticked = 0;
    updateShopping(key, ({ basket }) => {
      const added = bagged.filter((id) => !basket.includes(id));
      ticked = added.length;
      return { basket: [...basket, ...added] };
    });
    receiptStore.set({ added: picked.map(({ place }) => place), ticked });
    router.replace('/kitchen/added');
  };

  return (
    <TitledScreen
      back="/kitchen/scan"
      gap={10}
      title="Check your items"
      subtitle={`${items.length} found${unnamed.length > 0 ? `, ${needs}` : ''}. Tap to fix.`}
      subtitleType="bodyM"
      footer={
        <PrimaryButton
          label={picked.length > 0 ? `Add ${picked.length} to pantry` : 'Nothing ticked'}
          disabled={picked.length === 0}
          onPress={handleAdd}
        />
      }>
      <PurchaseCard value={{ bought, store }} fields={tripFields} onOpen={setField} />
      {unnamed.length > 0 && (
        <Pressable
          accessibilityRole="button"
          onPress={() => setOpenKey(unnamed[0].key)}
          style={({ pressed }) => [
            styles.unnamed,
            { backgroundColor: theme.bgMint },
            pressed && styles.pressed,
          ]}>
          <View style={styles.text}>
            <ThemedText type="labelM" themeColor="textHeading">
              What’s this one?
            </ThemedText>
            <ThemedText type="caption" themeColor="textInk">
              {unnamed[0].text}
            </ThemedText>
          </View>
          <ThemedText type="labelM" themeColor="textAccent">
            Name it
          </ThemedText>
        </Pressable>
      )}
      <View>
        {shown.map((item) => {
          const label = [item.name, item.amount].filter(Boolean).join(', ');
          return (
            <View key={item.key} style={[styles.row, { borderBottomColor: theme.lineSoft }]}>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityLabel={label}
                aria-checked={item.isPicked}
                hitSlop={10}
                onPress={() => updateReceiptItem(item.key, { isPicked: !item.isPicked })}
                style={({ pressed }) => pressed && styles.pressed}>
                <CheckBox checked={item.isPicked} size={24} />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Fix ${label}`}
                onPress={() => setOpenKey(item.key)}
                style={({ pressed }) => [
                  styles.item,
                  (pressed || !item.isPicked) && styles.pressed,
                ]}>
                <FoodPhoto
                  name={item.name}
                  photo={getPantryItem(toPantryId(item.name), {}).photo}
                  size={40}
                />
                <View style={styles.text}>
                  <ThemedText type="labelM" themeColor="textInk">
                    {label}
                  </ThemedText>
                  <ThemedText type="caption" themeColor="textMuted">
                    {item.place}
                  </ThemedText>
                </View>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  item.expires
                    ? `${item.name} expires ${formatDate(item.expires)}`
                    : `Add when ${item.name} expires`
                }
                hitSlop={12}
                onPress={() => setExpiryKey(item.key)}
                style={({ pressed }) => pressed && styles.pressed}>
                <ThemedText type="labelM" themeColor="textAccent">
                  {item.expires ? formatDate(item.expires) : '+ Expiry'}
                </ThemedText>
              </Pressable>
            </View>
          );
        })}
      </View>
      {shown.length < named.length && (
        <TextButton
          label={`Show ${named.length - shown.length} more`}
          onPress={() => setShowsAll(true)}
        />
      )}
      {items.length === 0 && (
        <ThemedText type="bodyL" themeColor="textMuted">
          Nothing left to add. Go back to scan another receipt.
        </ThemedText>
      )}
      <PurchaseSheet
        field={field}
        title={field && getPurchaseTitle(field).replace(/\bit\b/, 'this')}
        value={{ bought, store }}
        onChange={(changes) => {
          if (changes.bought) updateReceipt({ bought: changes.bought });
          if ('store' in changes) updateReceipt({ store: changes.store });
        }}
        onClose={() => setField(undefined)}
      />
      {open && (
        <ItemSheet key={open.key} item={open} onClose={() => setOpenKey(undefined)} />
      )}
      {expiring && (
        <Sheet
          visible
          grabber
          title={getPurchaseTitle('expires')}
          onClose={() => setExpiryKey(undefined)}>
          <ThemedText type="bodyM" themeColor="textMuted">
            {expiring.name}
          </ThemedText>
          <PurchasePicker
            field="expires"
            value={{ bought, expires: expiring.expires }}
            onPick={(expires) => {
              updateReceiptItem(expiring.key, { expires });
              setExpiryKey(undefined);
            }}
          />
        </Sheet>
      )}
    </TitledScreen>
  );
}

const styles = StyleSheet.create({
  unnamed: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 7,
    borderBottomWidth: 1,
  },
  item: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  pressed: {
    opacity: 0.6,
  },
});

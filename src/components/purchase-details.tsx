import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Calendar } from '@/components/calendar';
import { ChipGroup } from '@/components/chip-group';
import { Sheet } from '@/components/sheet';
import { ThemedText } from '@/components/themed-text';
import { TextButton } from '@/components/ui/text-button';
import { TextField } from '@/components/ui/text-field';
import { getStores, instacart } from '@/constants/stores';
import { useTheme } from '@/hooks/use-theme';
import { kitchen } from '@/lib/kitchen';
import { describeDate } from '@/lib/pantry';
import { storeChoice } from '@/lib/store-choice';
import { addDays, getToday } from '@/lib/week';

export type Purchase = { bought?: string; expires?: string; store?: string };
export type PurchaseField = keyof Purchase;

const titles: Record<PurchaseField, string> = {
  bought: 'When did you buy it?',
  expires: 'When does it expire?',
  store: 'Where did you buy it?',
};
export const getPurchaseTitle = (field: PurchaseField) => titles[field];

type CardField = { field: PurchaseField; label: string; empty: string };

const itemFields: CardField[] = [
  { field: 'bought', label: 'Bought', empty: 'Add date' },
  { field: 'expires', label: 'Expires (optional)', empty: 'Add date' },
  { field: 'store', label: 'Bought at (optional)', empty: 'Add store' },
];
/** For a whole receipt, where every item has its own date to expire. */
export const tripFields: CardField[] = [
  { field: 'bought', label: 'Bought', empty: 'Add date' },
  { field: 'store', label: 'Store (optional)', empty: 'Add store' },
];

type PurchaseCardProps = {
  value: Purchase;
  /** In the order they are shown. */
  fields?: CardField[];
  onOpen: (field: PurchaseField) => void;
};

/** A white card with what is known about when and where something was bought. */
export function PurchaseCard({ value, fields = itemFields, onOpen }: PurchaseCardProps) {
  const theme = useTheme();
  const today = getToday();

  return (
    <View style={[styles.card, { backgroundColor: theme.bgSurface }]}>
      {fields.map(({ field, label, empty }, index) => {
        const saved = value[field];
        const text = saved && (field === 'store' ? saved : describeDate(saved, today));
        return (
          <Pressable
            key={field}
            accessibilityRole="button"
            accessibilityLabel={`${label}, ${text ?? empty}`}
            onPress={() => onOpen(field)}
            style={({ pressed }) => [
              styles.row,
              index > 0 && { borderTopWidth: 1, borderTopColor: theme.lineSoft },
              pressed && styles.pressed,
            ]}>
            <ThemedText type="bodyM" themeColor="textMuted">
              {label}
            </ThemedText>
            <ThemedText
              type="labelM"
              themeColor={text ? 'textInk' : 'textAccent'}
              style={styles.value}>
              {text ?? empty}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

const expiryOptions: Record<string, number> = { '3 days': 3, '1 week': 7, '2 weeks': 14 };
/** How far back something can have been bought, in days. */
const maxAge = 365;

type PurchasePickerProps = {
  field: PurchaseField;
  value: Purchase;
  /** Gets the new value, or undefined when it was cleared. */
  onPick: (value: string | undefined) => void;
};

/** The calendar or the stores. Goes in a sheet, and is done after one tap. */
export function PurchasePicker({ field, value, onPick }: PurchasePickerProps) {
  const today = getToday();
  const saved = value[field];

  if (field === 'store') return <StorePicker store={saved} onPick={onPick} />;
  if (field === 'bought') {
    return (
      <Calendar
        start={saved}
        end={saved}
        min={addDays(today, -maxAge)}
        max={today}
        onPick={onPick}
      />
    );
  }

  const selected = Object.keys(expiryOptions).find(
    (label) => addDays(today, expiryOptions[label]) === saved
  );
  // It can be past its date already.
  const min = [value.bought ?? today, saved ?? today, today].sort()[0];
  return (
    <>
      <ChipGroup
        options={Object.keys(expiryOptions)}
        selected={selected ?? ''}
        onPress={(label) => onPick(addDays(today, expiryOptions[label]))}
      />
      <Calendar start={saved} end={saved} min={min} onPick={onPick} />
      {saved ? <TextButton label="No date" onPress={() => onPick(undefined)} /> : null}
    </>
  );
}

const maxStores = 8;

function StorePicker({
  store,
  onPick,
}: {
  store?: string;
  onPick: (store: string | undefined) => void;
}) {
  const { zip } = storeChoice.useValue();
  const { details } = kitchen.useValue();
  const [name, setName] = useState('');
  const typed = name.trim();

  // The stores someone used before go first.
  const used = Object.values(details).flatMap((item) => item.store ?? []).reverse();
  const nearby = getStores(zip).filter(({ id }) => id !== instacart.id).map((item) => item.name);
  const options = [...new Set([...(store ? [store] : []), ...used, ...nearby])].slice(0, maxStores);

  return (
    <>
      <ChipGroup options={options} selected={store ?? ''} onPress={onPick} />
      <TextField
        label="Somewhere else"
        placeholder="Farmers market"
        maxLength={40}
        returnKeyType="done"
        value={name}
        onChangeText={setName}
        onSubmitEditing={() => typed && onPick(typed)}
      />
      {typed ? <TextButton label={`Use “${typed}”`} onPress={() => onPick(typed)} /> : null}
      {store && !typed ? <TextButton label="No store" onPress={() => onPick(undefined)} /> : null}
    </>
  );
}

type PurchaseSheetProps = {
  /** Undefined means closed. */
  field?: PurchaseField;
  /** Replaces the question at the top, such as "When do the eggs expire?" */
  title?: string;
  value: Purchase;
  onChange: (changes: Purchase) => void;
  onClose: () => void;
};

/** For screens. A sheet that is already open shows a PurchasePicker instead. */
export function PurchaseSheet({ field, title, value, onChange, onClose }: PurchaseSheetProps) {
  if (!field) return null;
  return (
    <Sheet visible grabber title={title ?? titles[field]} onClose={onClose}>
      <PurchasePicker
        field={field}
        value={value}
        onPick={(next) => {
          onChange({ [field]: next });
          onClose();
        }}
      />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingHorizontal: 14,
    paddingVertical: 2,
    borderRadius: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    paddingVertical: 14,
  },
  value: {
    flexShrink: 1,
    textAlign: 'right',
  },
  pressed: {
    opacity: 0.7,
  },
});

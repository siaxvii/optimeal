import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ChipGroup } from '@/components/chip-group';
import { EmptyMessage } from '@/components/empty-message';
import { FoodPhoto } from '@/components/food-photo';
import { PantryItemSheet } from '@/components/pantry-item-sheet';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import { kitchen } from '@/lib/kitchen';
import {
  describeExpiry,
  getPantryItems,
  isUseSoon,
  places,
  type PantryItem,
} from '@/lib/pantry';
import { formatDate, getToday } from '@/lib/week';

type PantryRowProps = {
  item: PantryItem;
  /** What is on the right: how many days are left, or how much there is. */
  status: string;
  isSoon?: boolean;
  onPress: () => void;
};

function PantryRow({ item, status, isSoon = false, onPress }: PantryRowProps) {
  const theme = useTheme();
  const detail = [item.place, item.bought && `Bought ${formatDate(item.bought)}`]
    .filter(Boolean)
    .join(' · ');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[item.name, item.place, status].join(', ')}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        isSoon ? styles.soonRow : { borderBottomWidth: 1, borderBottomColor: theme.lineSoft },
        pressed && styles.pressed,
      ]}>
      <FoodPhoto name={item.name} photo={item.photo} />
      <View style={styles.text}>
        <ThemedText type="labelL" themeColor="textInk">
          {item.name}
        </ThemedText>
        <ThemedText type="caption" themeColor={isSoon ? 'textInk' : 'textMuted'}>
          {detail}
        </ThemedText>
      </View>
      <ThemedText type="labelM" themeColor={isSoon ? 'textHeading' : 'textMuted'}>
        {status}
      </ThemedText>
    </Pressable>
  );
}

const all = 'All';

/** Everything at home. What expires soon is at the top. */
export function PantryList() {
  const theme = useTheme();
  const items = getPantryItems(kitchen.useValue());
  const [place, setPlace] = useState<string>(all);
  const [openId, setOpenId] = useState<string>();
  const today = getToday();

  if (items.length === 0) {
    return (
      <EmptyMessage
        photo={require('@/assets/images/welcome/salmon-bowl.png')}
        title="Nothing at home yet"
        body="Scan a receipt or add a few things, and you’ll see what you have before you shop."
      />
    );
  }

  const shown = items.filter((item) => place === all || item.place === place);
  const soon = shown
    .filter((item) => isUseSoon(item, today))
    .sort((a, b) => (a.expires ?? '').localeCompare(b.expires ?? ''));
  const stocked = shown.filter((item) => !soon.includes(item));

  return (
    <>
      <ChipGroup options={[all, ...places]} selected={place} onPress={setPlace} />
      {soon.length > 0 && (
        <View style={[styles.soon, { backgroundColor: theme.bgMint }]}>
          <ThemedText type="labelM" themeColor="textHeading" accessibilityRole="header">
            Use soon
          </ThemedText>
          {soon.map((item) => (
            <PantryRow
              key={item.id}
              isSoon
              item={item}
              status={describeExpiry(item.expires ?? today, today)}
              onPress={() => setOpenId(item.id)}
            />
          ))}
        </View>
      )}
      {stocked.length > 0 && (
        <View>
          <ThemedText type="labelM" themeColor="textMuted" accessibilityRole="header">
            Stocked
          </ThemedText>
          {stocked.map((item) => (
            <PantryRow
              key={item.id}
              item={item}
              status={item.left}
              onPress={() => setOpenId(item.id)}
            />
          ))}
        </View>
      )}
      {shown.length === 0 && (
        <ThemedText type="bodyL" themeColor="textMuted">
          Nothing in the {place.toLowerCase()}.
        </ThemedText>
      )}
      {openId !== undefined && (
        <PantryItemSheet id={openId} onClose={() => setOpenId(undefined)} />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  soon: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 9,
  },
  soonRow: {
    paddingVertical: 8,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  pressed: {
    opacity: 0.7,
  },
});

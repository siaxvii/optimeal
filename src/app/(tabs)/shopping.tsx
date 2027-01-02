import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AddItemSheet } from '@/components/add-item-sheet';
import { EmptyMessage } from '@/components/empty-message';
import { PantryList } from '@/components/pantry-list';
import { Screen } from '@/components/screen';
import { SlideSwitch } from '@/components/slide-switch';
import { ThemedText } from '@/components/themed-text';
import { BasketProgress } from '@/components/ui/basket-progress';
import { ListRow } from '@/components/ui/list-row';
import { PrimaryButton } from '@/components/ui/primary-button';
import { ShoppingRow } from '@/components/ui/shopping-row';
import { Tabs } from '@/components/ui/tabs';
import { TextButton } from '@/components/ui/text-button';
import { useShoppingList } from '@/hooks/use-shopping-list';
import { kitchen } from '@/lib/kitchen';
import { shoppingTab, shoppingTabs } from '@/lib/navigation';
import { describeUpdated } from '@/lib/pantry';
import { removeFromList, toggleInBasket, updateShopping } from '@/lib/shopping';
import { getToday, plural } from '@/lib/week';

export default function ShoppingScreen() {
  const { key, basket, sections, items, pantry, cupboard, extras, people, mealCount, trip } =
    useShoppingList();
  const { tab } = shoppingTab.useValue();
  const { have, updated } = kitchen.useValue();
  const isAtHome = tab === 'At home';
  const [isAdding, setIsAdding] = useState(false);
  /** What was checked before "Uncheck all", so a wrong tap can be undone. */
  const [cleared, setCleared] = useState<string[]>([]);

  const isEmpty = items.length === 0 && pantry.length === 0;
  const inBasket = items.filter((item) => basket.includes(item.id)).length;
  const isDone = trip.left.length === 0 && inBasket > 0;
  const basketAction = inBasket > 0 ? 'Uncheck all' : cleared.length > 0 ? 'Undo' : undefined;
  const handleBasket = () => {
    const isUndo = inBasket === 0;
    setCleared(isUndo ? [] : basket);
    updateShopping(key, () => ({ basket: isUndo ? cleared : [] }));
  };
  const checked = [...(cupboard?.have ?? []), ...(cupboard?.buy ?? [])];
  const unchecked = pantry.filter(({ id }) => !checked.includes(id)).length;
  const toBuy = pantry.filter(({ id }) => cupboard?.buy.includes(id)).length;

  const title = isAtHome ? 'Your kitchen' : 'Shopping list';
  const pantryText = [plural(have.length, 'item'), updated && describeUpdated(updated, getToday())]
    .filter(Boolean)
    .join(', ');
  const subtitle = isAtHome
    ? have.length > 0
      ? pantryText
      : 'What you have, before you shop'
    : mealCount > 0
      ? `Everything for your ${plural(mealCount, 'meal')}, added up`
      : isEmpty
        ? 'Your meals decide what goes on it'
        : 'The items you added';

  const list = isEmpty ? (
    <>
      <EmptyMessage
        photo={require('@/assets/images/welcome/chicken-burrito-bowl.png')}
        title="Nothing to buy yet"
        body="Plan a week and your ingredients show up here, added up and sorted by aisle."
      />
      <TextButton label="Add an item" onPress={() => setIsAdding(true)} />
    </>
  ) : (
    <>
      {items.length > 0 && (
        <BasketProgress
          inBasket={inBasket}
          total={items.length}
          action={basketAction}
          onAction={handleBasket}
        />
      )}
      {pantry.length > 0 && (
        <ListRow
          title={
            unchecked > 0 ? `${plural(unchecked, 'pantry item')} to check` : 'Cupboard checked'
          }
          detail={
            unchecked > 0
              ? 'Seasonings and oils you may already have'
              : toBuy > 0
                ? `${plural(toBuy, 'item')} added to your list`
                : 'You have every seasoning and oil'
          }
          action={unchecked > 0 ? 'Check' : 'Edit'}
          onPress={() => router.push('/shop/cupboard')}
        />
      )}
      {sections.map(({ title: aisle, items: sectionItems }) => (
        <View key={aisle} style={styles.section}>
          <ThemedText type="titleM" themeColor="textHeading" accessibilityRole="header">
            {aisle}
          </ThemedText>
          {sectionItems.map((item) => (
            <ShoppingRow
              key={item.id}
              name={item.name}
              amount={item.amount}
              photo={item.photo}
              checked={basket.includes(item.id)}
              onPress={() => toggleInBasket(key, item.id)}
            />
          ))}
        </View>
      ))}
      {extras.map(({ recipe, ingredientIds }) => (
        <ListRow
          key={recipe.id}
          title={recipe.name}
          detail={`You added ${plural(ingredientIds.length, 'item')}`}
          action="Remove"
          onPress={() => removeFromList(key, recipe.id)}
        />
      ))}
      {mealCount > 0 && (
        <ListRow
          title={`Shopping for ${plural(people, 'person', 'people')}`}
          detail="Change the servings and the amounts follow"
          action="Edit"
          onPress={() => router.push('/shop/servings')}
        />
      )}
      <TextButton label="Add an item" onPress={() => setIsAdding(true)} />
    </>
  );

  return (
    <Screen
      bottomInset={false}
      contentStyle={styles.content}
      footerStyle={styles.footer}
      footer={
        isAtHome ? (
          <PrimaryButton label="Scan a receipt" onPress={() => router.push('/kitchen/scan')} />
        ) : isEmpty ? (
          <PrimaryButton
            label="Plan my week"
            onPress={() => router.push('/onboarding/generating')}
          />
        ) : items.length > 0 ? (
          <PrimaryButton
            label={isDone ? 'Finish shopping' : 'Get groceries'}
            onPress={() => router.push(isDone ? '/shop/done' : '/shop')}
          />
        ) : undefined
      }>
      <View style={styles.titleRow}>
        <View style={styles.title}>
          <ThemedText type="displayL" themeColor="textHeading" accessibilityRole="header">
            {title}
          </ThemedText>
          <ThemedText type="bodyM" themeColor="textMuted">
            {subtitle}
          </ThemedText>
        </View>
        {isAtHome && (
          <Pressable
            accessibilityRole="button"
            hitSlop={12}
            onPress={() => router.push('/kitchen/add')}
            style={({ pressed }) => pressed && styles.pressed}>
            <ThemedText type="labelM" themeColor="textAccent">
              + Add item
            </ThemedText>
          </Pressable>
        )}
      </View>
      <Tabs
        options={shoppingTabs}
        value={tab}
        onChange={(next) => shoppingTab.set({ tab: next })}
      />
      <SlideSwitch index={shoppingTabs.indexOf(tab)} edge={16} style={styles.page}>
        {isAtHome ? <PantryList /> : list}
      </SlideSwitch>
      {isAdding && <AddItemSheet week={key} onClose={() => setIsAdding(false)} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 14,
    paddingHorizontal: 16,
  },
  page: {
    gap: 14,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  title: {
    flex: 1,
  },
  pressed: {
    opacity: 0.7,
  },
  section: {
    paddingHorizontal: 8,
  },
  footer: {
    paddingHorizontal: 16,
  },
});

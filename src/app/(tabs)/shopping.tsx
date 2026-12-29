import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AddItemSheet } from '@/components/add-item-sheet';
import { EmptyMessage } from '@/components/empty-message';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { BasketProgress } from '@/components/ui/basket-progress';
import { ListRow } from '@/components/ui/list-row';
import { PrimaryButton } from '@/components/ui/primary-button';
import { ShoppingRow } from '@/components/ui/shopping-row';
import { TextButton } from '@/components/ui/text-button';
import { useShoppingList } from '@/hooks/use-shopping-list';
import { removeFromList, toggleInBasket, updateShopping } from '@/lib/shopping';
import { plural } from '@/lib/week';

export default function ShoppingScreen() {
  const { key, basket, sections, items, pantry, cupboard, extras, people, mealCount, trip } =
    useShoppingList();
  const [isAdding, setIsAdding] = useState(false);
  /** What was checked before "Uncheck all", so a wrong tap can be undone. */
  const [cleared, setCleared] = useState<string[]>([]);
  const addSheet = isAdding && <AddItemSheet week={key} onClose={() => setIsAdding(false)} />;

  if (items.length === 0 && pantry.length === 0) {
    return (
      <Screen
        bottomInset={false}
        footer={
          <>
            <PrimaryButton
              label="Plan my week"
              onPress={() => router.push('/onboarding/generating')}
            />
            <TextButton label="Add an item" onPress={() => setIsAdding(true)} />
          </>
        }>
        <EmptyMessage
          photo={require('@/assets/images/welcome/chicken-burrito-bowl.png')}
          title="Nothing to buy yet"
          body="Plan a week and your ingredients show up here, added up and sorted by aisle."
        />
        {addSheet}
      </Screen>
    );
  }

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

  return (
    <Screen
      bottomInset={false}
      contentStyle={styles.content}
      footerStyle={styles.footer}
      footer={
        items.length > 0 ? (
          <PrimaryButton
            label={isDone ? 'Finish shopping' : 'Get groceries'}
            onPress={() => router.push(isDone ? '/shop/done' : '/shop')}
          />
        ) : undefined
      }>
      <View>
        <ThemedText type="displayL" themeColor="textHeading" accessibilityRole="header">
          Shopping list
        </ThemedText>
        <ThemedText type="bodyM" themeColor="textMuted">
          {mealCount > 0
            ? `Everything for your ${plural(mealCount, 'meal')}, added up`
            : 'The items you added'}
        </ThemedText>
      </View>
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
      {sections.map(({ title, items: sectionItems }) => (
        <View key={title} style={styles.section}>
          <ThemedText type="titleM" themeColor="textHeading" accessibilityRole="header">
            {title}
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
      {addSheet}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 14,
    paddingHorizontal: 16,
  },
  section: {
    paddingHorizontal: 8,
  },
  footer: {
    paddingHorizontal: 16,
  },
});

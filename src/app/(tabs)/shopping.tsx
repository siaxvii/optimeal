import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { BasketProgress } from '@/components/ui/basket-progress';
import { ListRow } from '@/components/ui/list-row';
import { PrimaryButton } from '@/components/ui/primary-button';
import { ShoppingRow } from '@/components/ui/shopping-row';
import { useOnboarding } from '@/hooks/use-onboarding';
import { useFindRecipe } from '@/hooks/use-recipe';
import { useWeek } from '@/hooks/use-week';
import { showNotice } from '@/lib/notice';
import { buildShoppingList, removeFromList, toggleInBasket, useShopping } from '@/lib/shopping';
import { getPeople } from '@/lib/week';

const plural = (count: number, one: string, many = `${one}s`) =>
  `${count} ${count === 1 ? one : many}`;

export default function ShoppingScreen() {
  const { answers } = useOnboarding();
  const { plan, key } = useWeek();
  const { basket, added } = useShopping(key);
  const findRecipe = useFindRecipe();

  // A recipe can be deleted after it was added.
  const extras = Object.entries(added).flatMap(([id, ingredientIds]) => {
    const recipe = findRecipe(id);
    return recipe ? [{ recipe, ingredientIds }] : [];
  });
  const { sections, pantryCount } = buildShoppingList(plan, extras, getPeople(answers));

  const items = sections.flatMap((section) => section.items);
  const inBasket = items.filter((item) => basket.includes(item.id)).length;
  const meals = plan.flatMap((day) => Object.values(day)).filter(Boolean).length;

  return (
    <Screen
      bottomInset={false}
      contentStyle={styles.content}
      footerStyle={styles.footer}
      footer={
        items.length > 0 ? (
          <PrimaryButton
            label="Get groceries"
            // TODO: Open How To Shop (S2 in Figma) once it exists.
            onPress={() => showNotice('Ordering groceries is coming soon.')}
          />
        ) : undefined
      }>
      <View>
        <ThemedText type="displayL" themeColor="textHeading" accessibilityRole="header">
          Shopping list
        </ThemedText>
        <ThemedText type="bodyM" themeColor="textMuted">
          {items.length > 0
            ? `Everything for your ${plural(meals + extras.length, 'meal')}, added up`
            : 'Plan some meals and we’ll write the list'}
        </ThemedText>
      </View>
      {items.length > 0 && <BasketProgress inBasket={inBasket} total={items.length} />}
      {pantryCount > 0 && (
        <ListRow
          title={`${plural(pantryCount, 'pantry item')} to check`}
          detail="Seasonings and oils you may already have"
          action="Check"
          // TODO: Open Cupboard Check (S8 in Figma) once it exists.
          onPress={() => showNotice('Checking your pantry is coming soon.')}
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

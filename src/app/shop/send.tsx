import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { TitledScreen } from '@/components/titled-screen';
import { Banner } from '@/components/ui/banner';
import { IngredientRow } from '@/components/ui/ingredient-row';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { findStore, instacart } from '@/constants/stores';
import { useHousehold } from '@/hooks/use-household';
import { useOnboarding } from '@/hooks/use-onboarding';
import { useShoppingList } from '@/hooks/use-shopping-list';
import { joinNames } from '@/lib/allergens';
import { getMealNeeds } from '@/lib/household';
import { showNotice } from '@/lib/notice';
import { openLink } from '@/lib/open-link';
import { copyList } from '@/lib/share-list';
import { toggleInBasket, toListText, updateShopping } from '@/lib/shopping';
import { plural } from '@/lib/week';

const shownCount = 5;

// TODO: Fill the cart once the app is connected to a store. For now the list is copied.
export default function SendListScreen() {
  const { store: storeId } = useLocalSearchParams<{ store?: string }>();
  const store = findStore(storeId) ?? instacart;
  const { answers } = useOnboarding();
  const { people } = useHousehold();
  const { key, basket, trip } = useShoppingList();
  const [showsAll, setShowsAll] = useState(false);
  const [isOpened, setIsOpened] = useState(false);

  const items = trip.sections.flatMap((section) => section.items);
  if (items.length === 0) return <Redirect href="/shopping" />;

  const avoided = getMealNeeds(answers, { people, ownMeals: [] }, 'Dinner').neverInclude;
  const swapNote =
    avoided.length > 0
      ? `If the store swaps an item, check it for ${joinNames(avoided)} before you pay.`
      : 'If the store swaps an item, check that it still works for your recipe.';

  const handleOpen = async () => {
    const copied = await copyList(toListText(trip.sections, basket));
    showNotice(copied ? `List copied. Look up the items at ${store.name}.` : 'We couldn’t copy the list.');
    if (!copied) return;
    setIsOpened(true);
    await openLink(store.url);
  };

  const handleOrdered = () => {
    updateShopping(key, () => ({ basket: [...new Set([...basket, ...items.map(({ id }) => id)])] }));
    router.push('/shop/done?way=order');
  };

  return (
    <TitledScreen
      back="/shop/stores"
      title={`Order from ${store.name}`}
      subtitle="We copy your list and open their site. Look up your items there, then pick a time and pay."
      footer={
        <>
          {isOpened ? (
            <>
              <PrimaryButton label="I placed my order" onPress={handleOrdered} />
              <TextButton label={`Open ${store.name} again`} onPress={() => void handleOpen()} />
            </>
          ) : (
            <>
              <PrimaryButton
                label={`Copy list and open ${store.name}`}
                disabled={trip.left.length === 0}
                onPress={() => void handleOpen()}
              />
              <TextButton
                label="Use a checklist instead"
                onPress={() => router.push('/shop/aisle/1')}
              />
            </>
          )}
        </>
      }>
      <Banner title="Double-check swaps" body={swapNote} />
      <ThemedText type="titleM" themeColor="textInk" accessibilityRole="header">
        {plural(trip.left.length, 'item')} to order
      </ThemedText>
      {items.slice(0, showsAll ? undefined : shownCount).map(({ id, name, amount }) => (
        <IngredientRow
          key={id}
          name={name}
          amount={amount}
          checked={basket.includes(id)}
          onPress={() => toggleInBasket(key, id)}
        />
      ))}
      {items.length > shownCount && (
        <Pressable accessibilityRole="button" hitSlop={12} onPress={() => setShowsAll(!showsAll)}>
          <ThemedText type="labelL" themeColor="textAccent">
            {showsAll ? 'Show fewer' : `Show all ${items.length}`}
          </ThemedText>
        </Pressable>
      )}
    </TitledScreen>
  );
}

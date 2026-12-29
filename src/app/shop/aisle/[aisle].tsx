import { Redirect, router, useLocalSearchParams } from 'expo-router';

import { TitledScreen } from '@/components/titled-screen';
import { PrimaryButton } from '@/components/ui/primary-button';
import { ShoppingRow } from '@/components/ui/shopping-row';
import { useShoppingList } from '@/hooks/use-shopping-list';
import { showNotice } from '@/lib/notice';
import { toggleInBasket } from '@/lib/shopping';
import { plural } from '@/lib/week';

export default function AisleScreen() {
  const { aisle } = useLocalSearchParams<{ aisle: string }>();
  const { key, basket, trip } = useShoppingList();

  const number = Number(aisle);
  const section = trip.sections[number - 1];
  if (!section) return <Redirect href="/shopping" />;

  const next = trip.sections[number];
  const inBasket = section.items.filter((item) => basket.includes(item.id)).length;

  const handleNext = () => {
    if (next) {
      router.push(`/shop/aisle/${number + 1}`);
      return;
    }
    if (router.canDismiss()) router.dismissAll();
    router.replace('/shopping');
    const left = trip.left.length;
    showNotice(left > 0 ? `${plural(left, 'item')} still to get.` : 'You got everything.');
  };

  return (
    <TitledScreen
      back="/shop"
      title={section.title}
      subtitle={`Aisle group ${number} of ${trip.sections.length}, ${inBasket} of ${section.items.length} in your basket`}
      footer={
        <PrimaryButton label={next ? `Next: ${next.title}` : 'Finish shopping'} onPress={handleNext} />
      }>
      {section.items.map((item) => (
        <ShoppingRow
          key={item.id}
          name={item.name}
          amount={item.amount}
          photo={item.photo}
          checked={basket.includes(item.id)}
          onPress={() => toggleInBasket(key, item.id)}
        />
      ))}
    </TitledScreen>
  );
}

import { Redirect, router } from 'expo-router';
import { useState } from 'react';

import { RadioRows } from '@/components/radio-rows';
import { ThemedText } from '@/components/themed-text';
import { TitledScreen } from '@/components/titled-screen';
import { OptionRow } from '@/components/ui/option-row';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { useShoppingList } from '@/hooks/use-shopping-list';
import { shareList } from '@/lib/share-list';
import { toListText, updateShopping } from '@/lib/shopping';
import { plural } from '@/lib/week';

const ways = [
  {
    value: 'pickup',
    title: 'Order from a store',
    detail: 'H-E-B, Walmart, Kroger and more, for pickup or delivery',
  },
  {
    value: 'store',
    title: 'Shop in person',
    detail: 'A checklist by aisle, so you only walk the store once',
  },
  { value: 'share', title: 'Share the list', detail: 'Send it to whoever’s going' },
] as const;

const maxNamed = 3;

export default function HowToShopScreen() {
  const { key, items, basket, trip, skipsHave, mealCount } = useShoppingList();
  const [way, setWay] = useState<(typeof ways)[number]['value']>('pickup');

  if (items.length === 0) return <Redirect href="/shopping" />;

  const names = trip.atHome.map(({ name }, index) => (index === 0 ? name : name.toLowerCase()));
  const rest = names.length - maxNamed;
  const atHome =
    rest > 0
      ? `${names.slice(0, maxNamed).join(', ')} and ${rest} more`
      : names.join(', ');

  const handleContinue = () => {
    if (way === 'pickup') router.push('/shop/stores');
    else if (way === 'store') router.push('/shop/aisle/1');
    else void shareList(toListText(trip.sections, basket));
  };

  return (
    <TitledScreen
      back="/shopping"
      title="How do you want to shop?"
      subtitle={`${plural(trip.left.length, 'item')} left for ${plural(mealCount, 'meal')}`}
      footer={
        <>
          <PrimaryButton
            label={trip.left.length === 0 ? 'You have everything' : 'Continue'}
            disabled={trip.left.length === 0}
            onPress={handleContinue}
          />
          {way === 'store' && (
            <TextButton label="Find a store nearby" onPress={() => router.push('/shop/find')} />
          )}
        </>
      }>
      <RadioRows options={ways} value={way} onChange={setWay} />
      {names.length > 0 && (
        <>
          <ThemedText type="titleM" themeColor="textInk" accessibilityRole="header">
            Before you go
          </ThemedText>
          <OptionRow
            title="Skip what I already have"
            detail={atHome}
            selected={skipsHave}
            onPress={() => updateShopping(key, (state) => ({ skipsHave: !state.skipsHave }))}
          />
        </>
      )}
    </TitledScreen>
  );
}

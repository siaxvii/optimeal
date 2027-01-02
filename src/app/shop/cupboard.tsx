import { Redirect } from 'expo-router';
import { useState } from 'react';

import { TitledScreen } from '@/components/titled-screen';
import { Banner } from '@/components/ui/banner';
import { PrimaryButton } from '@/components/ui/primary-button';
import { ShoppingRow } from '@/components/ui/shopping-row';
import { useShoppingList } from '@/hooks/use-shopping-list';
import { kitchen } from '@/lib/kitchen';
import { goBack } from '@/lib/navigation';
import { removeFromPantry, tickAtHome } from '@/lib/pantry';
import { updateShopping } from '@/lib/shopping';

export default function CupboardScreen() {
  const { key, pantry, cupboard } = useShoppingList();
  const { cupboard: remembered, have: atHome } = kitchen.useValue();
  // Starts with what was there last time. What ran out this week stays off.
  const [have, setHave] = useState<string[]>(() =>
    [...new Set([...remembered, ...atHome])].filter((id) => !cupboard?.buy.includes(id))
  );

  if (pantry.length === 0) return <Redirect href="/shopping" />;

  const ids = pantry.map((item) => item.id);
  const buy = ids.filter((id) => !have.includes(id));

  const handleToggle = (id: string) =>
    setHave(have.includes(id) ? have.filter((other) => other !== id) : [...have, id]);

  const handleSave = () => {
    updateShopping(key, () => ({
      cupboard: { have: ids.filter((id) => have.includes(id)), buy },
    }));
    kitchen.set({ cupboard: have });
    // The same things show up under "At home".
    tickAtHome(ids.filter((id) => have.includes(id)));
    removeFromPantry(buy);
    goBack('/shopping');
  };

  return (
    <TitledScreen
      gap={10}
      title="Check your cupboard"
      subtitle="No need to buy what you’ve got. Tick it and we add the rest."
      subtitleType="bodyM"
      footer={
        <PrimaryButton
          label={buy.length > 0 ? `Add ${buy.length} to my list` : 'I have everything'}
          onPress={handleSave}
        />
      }>
      {pantry.map(({ id, name, amount, photo }) => (
        <ShoppingRow
          key={id}
          name={name}
          amount={amount}
          photo={photo}
          checked={have.includes(id)}
          onPress={() => handleToggle(id)}
        />
      ))}
      <Banner title="Check the label" body="Spice blends can hide allergens." />
    </TitledScreen>
  );
}

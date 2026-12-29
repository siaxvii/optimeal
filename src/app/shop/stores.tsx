import { router } from 'expo-router';

import { RadioRows } from '@/components/radio-rows';
import { TitledScreen } from '@/components/titled-screen';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { TextField } from '@/components/ui/text-field';
import { getStores, instacart } from '@/constants/stores';
import { openMaps } from '@/lib/open-link';
import { storeChoice } from '@/lib/store-choice';

const zipLength = 5;

export default function StoresScreen() {
  const { zip, storeId } = storeChoice.useValue();
  const stores = getStores(zip);
  const store = stores.find(({ id }) => id === storeId) ?? stores[0];
  const hasZip = zip.length === zipLength;

  return (
    <TitledScreen
      back="/shop"
      title="Where do you want to order?"
      subtitle="Add your ZIP code to see the stores in your state."
      footer={
        <>
          <PrimaryButton
            label={`Continue with ${store.name}`}
            onPress={() => router.push(`/shop/send?store=${store.id}`)}
          />
          {store.id !== instacart.id && (
            <TextButton
              label={`Find ${store.name} near ${hasZip ? zip : 'me'}`}
              onPress={() => void openMaps(hasZip ? `${store.name} near ${zip}` : store.name)}
            />
          )}
        </>
      }>
      <TextField
        label="ZIP code"
        help="Stays on this device"
        searchIcon
        keyboardType="number-pad"
        inputMode="numeric"
        autoComplete="postal-code"
        textContentType="postalCode"
        maxLength={zipLength}
        value={zip}
        onChangeText={(text) => storeChoice.set({ zip: text.replace(/\D/g, '') })}
      />
      <RadioRows
        options={stores.map(({ id, name, detail }) => ({ value: id, title: name, detail }))}
        value={store.id}
        onChange={(id) => storeChoice.set({ storeId: id })}
      />
    </TitledScreen>
  );
}

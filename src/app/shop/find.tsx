import { useState } from 'react';

import { TitledScreen } from '@/components/titled-screen';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { TextField } from '@/components/ui/text-field';
import { openMaps } from '@/lib/open-link';

const zipLength = 5;

export default function FindStoresScreen() {
  const [zip, setZip] = useState('');
  const [error, setError] = useState<string>();

  const handleSearch = () => {
    if (zip.length === zipLength) void openMaps(`grocery stores near ${zip}`);
    else setError('Enter all 5 digits');
  };

  return (
    <TitledScreen
      back="/shop"
      title="Find stores without sharing location"
      subtitle="Just a ZIP code. We only use it to find stores."
      footer={
        <>
          <PrimaryButton label="Search stores in Maps" onPress={handleSearch} />
          <TextButton
            label="Use my location in Maps"
            onPress={() => void openMaps('grocery stores')}
          />
        </>
      }>
      <TextField
        label="ZIP code"
        help="5 digits"
        error={error}
        searchIcon
        keyboardType="number-pad"
        inputMode="numeric"
        autoComplete="postal-code"
        textContentType="postalCode"
        maxLength={zipLength}
        returnKeyType="search"
        value={zip}
        onChangeText={(text) => {
          setZip(text.replace(/\D/g, ''));
          setError(undefined);
        }}
        onSubmitEditing={handleSearch}
      />
    </TitledScreen>
  );
}

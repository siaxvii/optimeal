import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { TitledScreen } from '@/components/titled-screen';
import { Banner } from '@/components/ui/banner';
import { IngredientRow } from '@/components/ui/ingredient-row';
import { PrimaryButton } from '@/components/ui/primary-button';
import { useHousehold } from '@/hooks/use-household';
import { useOnboarding } from '@/hooks/use-onboarding';
import { useShoppingList } from '@/hooks/use-shopping-list';
import { useTheme } from '@/hooks/use-theme';
import { goBack } from '@/lib/navigation';
import { toggleInBasket, updateShopping } from '@/lib/shopping';
import { getPeople, plural } from '@/lib/week';

const maxPeople = 20;
const shownCount = 4;

export default function ServingsScreen() {
  const theme = useTheme();
  const { answers } = useOnboarding();
  const { people: others } = useHousehold();
  const current = useShoppingList();
  const [people, setPeople] = useState(current.people);
  const { items, key, basket } = useShoppingList(people);

  // The amounts that differ first, then the top of the list.
  const isChanged = ({ id, amount }: (typeof items)[number]) =>
    current.items.find((item) => item.id === id)?.amount !== amount;
  const shown = [...items.filter(isChanged), ...items.filter((item) => !isChanged(item))].slice(
    0,
    shownCount
  );

  const handleSave = () => {
    // The usual number is not saved, so the list follows the household setting.
    const usual = getPeople(answers, others.length);
    updateShopping(key, () => ({ servings: people === usual ? undefined : people }));
    goBack('/shopping');
  };

  const renderStep = (sign: string, label: string, next: number) => {
    const isOff = next < 1 || next > maxPeople;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        disabled={isOff}
        hitSlop={8}
        onPress={() => setPeople(next)}
        style={({ pressed }) => [
          styles.step,
          { backgroundColor: theme.bgMint },
          (pressed || isOff) && styles.dimmed,
        ]}>
        <ThemedText type="displayL" themeColor="textHeading">
          {sign}
        </ThemedText>
      </Pressable>
    );
  };

  return (
    <TitledScreen
      back="/shopping"
      title="How many servings?"
      subtitle="Change this and the amounts follow."
      footer={<PrimaryButton label="Update list" onPress={handleSave} />}>
      <View
        style={[styles.card, { backgroundColor: theme.bgSurface, borderColor: theme.lineSubtle }]}>
        {renderStep('−', 'One fewer', people - 1)}
        <ThemedText
          type="displayL"
          themeColor="textHeading"
          accessibilityLiveRegion="polite"
          style={styles.count}>
          {plural(people, 'person', 'people')}
        </ThemedText>
        {renderStep('+', 'One more', people + 1)}
      </View>
      {shown.length > 0 && (
        <ThemedText type="titleM" themeColor="textInk" accessibilityRole="header">
          What changes
        </ThemedText>
      )}
      {shown.map(({ id, name, amount }) => (
        <IngredientRow
          key={id}
          name={name}
          amount={amount}
          checked={basket.includes(id)}
          onPress={() => toggleInBasket(key, id)}
        />
      ))}
      <Banner
        title="Package sizes"
        body="We round up to real package sizes, so you may have a little extra."
      />
    </TitledScreen>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderWidth: 1,
    borderRadius: 20,
  },
  step: {
    width: 38,
    height: 38,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  count: {
    flex: 1,
    paddingVertical: 12,
    textAlign: 'center',
  },
  dimmed: {
    opacity: 0.5,
  },
});

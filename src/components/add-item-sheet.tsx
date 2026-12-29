import { useState } from 'react';

import { Sheet } from '@/components/sheet';
import { ListRow } from '@/components/ui/list-row';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { TextField } from '@/components/ui/text-field';
import { updateShopping, useShopping } from '@/lib/shopping';

type AddItemSheetProps = {
  /** The Monday of the list. */
  week: string;
  onClose: () => void;
};

/** Adds something to the shopping list that is not in a recipe, or takes it off again. */
export function AddItemSheet({ week, onClose }: AddItemSheetProps) {
  const { typed } = useShopping(week);
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const canAdd = name.trim() !== '';

  const handleAdd = () => {
    if (!canAdd) return;
    const item = { id: `typed/${Date.now()}`, name: name.trim(), amount: amount.trim() };
    updateShopping(week, (state) => ({ typed: [...state.typed, item] }));
    setName('');
    setAmount('');
  };

  const handleRemove = (id: string) =>
    updateShopping(week, (state) => ({
      typed: state.typed.filter((item) => item.id !== id),
      basket: state.basket.filter((other) => other !== id),
    }));

  return (
    <Sheet
      visible
      title="Add an item"
      onClose={onClose}
      footer={
        <>
          <PrimaryButton label="Add to list" disabled={!canAdd} onPress={handleAdd} />
          <TextButton label="Done" onPress={onClose} />
        </>
      }>
      <TextField
        label="Item"
        placeholder="Coffee"
        maxLength={60}
        returnKeyType="done"
        value={name}
        onChangeText={setName}
        onSubmitEditing={handleAdd}
      />
      <TextField
        label="Amount"
        help="You can leave this empty"
        placeholder="1 bag"
        maxLength={30}
        returnKeyType="done"
        value={amount}
        onChangeText={setAmount}
        onSubmitEditing={handleAdd}
      />
      {typed.map((item) => (
        <ListRow
          key={item.id}
          title={item.name}
          detail={item.amount || undefined}
          action="Remove"
          onPress={() => handleRemove(item.id)}
        />
      ))}
    </Sheet>
  );
}

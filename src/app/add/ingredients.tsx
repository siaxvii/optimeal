import { router } from 'expo-router';
import { useState } from 'react';

import { AddRecipeStep } from '@/components/add-recipe-step';
import { AllergenBanner } from '@/components/allergen-banner';
import { ChipGroup } from '@/components/chip-group';
import { Sheet } from '@/components/sheet';
import { ThemedText } from '@/components/themed-text';
import { ListRow } from '@/components/ui/list-row';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { TextField } from '@/components/ui/text-field';
import { findFoodPhoto } from '@/constants/foods';
import { addIngredientLine, cookbook, updateEditing, type DraftRecipe } from '@/lib/cookbook';
import { commonSeasonings, moreSeasonings } from '@/lib/recipe-text';

const more = '+ More';
const rowPadding = { paddingVertical: 6, paddingHorizontal: 10 };

type DraftIngredient = DraftRecipe['ingredients'][number];

function EditSheet({ ingredient, onClose }: { ingredient: DraftIngredient; onClose: () => void }) {
  const [name, setName] = useState(ingredient.name);
  const [amount, setAmount] = useState(ingredient.amount);

  const update = (change: (list: DraftIngredient[]) => DraftIngredient[]) => {
    updateEditing({ ingredients: change(cookbook.get().editing?.ingredients ?? []) });
    onClose();
  };
  const handleSave = () =>
    update((list) =>
      list.map((item) =>
        item.id === ingredient.id
          ? { ...item, name: name.trim() || item.name, amount: amount.trim() }
          : item
      )
    );
  const handleRemove = () => update((list) => list.filter((item) => item.id !== ingredient.id));

  return (
    <Sheet
      visible
      title="Edit ingredient"
      onClose={onClose}
      footer={
        <>
          <PrimaryButton label="Save ingredient" onPress={handleSave} />
          <TextButton label="Remove ingredient" onPress={handleRemove} />
        </>
      }>
      <TextField label="Name" value={name} onChangeText={setName} />
      <TextField
        label="Amount"
        placeholder="e.g. 1 cup"
        autoFocus={!ingredient.amount}
        value={amount}
        onChangeText={setAmount}
        onSubmitEditing={handleSave}
      />
    </Sheet>
  );
}

export default function IngredientsScreen() {
  const [text, setText] = useState('');
  const [showsMore, setShowsMore] = useState(false);
  const [editingId, setEditingId] = useState<string>();

  const handleAdd = () => {
    const { editing } = cookbook.get();
    if (!editing || !text.trim()) return;
    updateEditing(addIngredientLine(editing, text));
    setText('');
  };

  const handleSeasoning = (name: string, { seasonings }: DraftRecipe) => {
    if (name === more) setShowsMore(true);
    else if (seasonings.some((item) => item.name === name)) {
      updateEditing({ seasonings: seasonings.filter((item) => item.name !== name) });
    } else updateEditing({ seasonings: [...seasonings, { name, amount: '' }] });
  };

  return (
    <AddRecipeStep
      step={2}
      title="Ingredients"
      gap={6}
      next={{
        label: 'Next: steps',
        onPress: () => {
          // Text that was typed but not added yet would be lost otherwise.
          handleAdd();
          router.push('/add/steps');
        },
      }}>
      {(draft) => {
        const picked = draft.seasonings.map((item) => item.name);
        const offered = [...commonSeasonings, ...(showsMore ? moreSeasonings : [])];
        const others = picked.filter((name) => !offered.includes(name));
        const editedIngredient = draft.ingredients.find((item) => item.id === editingId);

        return (
          <>
            <TextField
              label="Add an ingredient"
              help="For example, 2 carrots"
              placeholder="Amount and name"
              returnKeyType="done"
              submitBehavior="submit"
              value={text}
              onChangeText={setText}
              onSubmitEditing={handleAdd}
              trailing={text.trim() ? <TextButton label="Add" onPress={handleAdd} /> : undefined}
            />
            <ChipGroup
              title="Seasonings"
              titleColor="textHeading"
              options={[...offered, ...others, ...(showsMore ? [] : [more])]}
              selected={picked}
              onPress={(name) => handleSeasoning(name, draft)}
            />
            <ThemedText type="titleM" themeColor="textHeading" accessibilityRole="header">
              Ingredients
            </ThemedText>
            {draft.ingredients.length === 0 && (
              <ThemedText type="bodyM" themeColor="textMuted">
                Nothing yet. Add the first one above.
              </ThemedText>
            )}
            {draft.ingredients.map((item) => (
              <ListRow
                key={item.id}
                padding={rowPadding}
                title={item.name}
                detail={item.amount || 'Needs an amount'}
                photo={findFoodPhoto(item.name)}
                action={item.amount ? 'Edit' : 'Fix'}
                onPress={() => setEditingId(item.id)}
              />
            ))}
            <AllergenBanner
              ingredients={[...draft.ingredients.map((item) => item.name), ...picked]}
              advice="Check package labels."
            />
            {editedIngredient && (
              <EditSheet
                key={editedIngredient.id}
                ingredient={editedIngredient}
                onClose={() => setEditingId(undefined)}
              />
            )}
          </>
        );
      }}
    </AddRecipeStep>
  );
}

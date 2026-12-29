import { router } from 'expo-router';

import { AddRecipeStep } from '@/components/add-recipe-step';
import { ChipGroup } from '@/components/chip-group';
import { PhotoField } from '@/components/photo-field';
import { TextField } from '@/components/ui/text-field';
import { toggle } from '@/hooks/use-onboarding';
import { updateEditing } from '@/lib/cookbook';

const mealTypes = ['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Dessert'];

export default function BasicsScreen() {
  return (
    <AddRecipeStep
      step={1}
      title="Start with the basics"
      next={{ label: 'Next: ingredients', onPress: () => router.push('/add/ingredients') }}>
      {(draft) => (
        <>
          <PhotoField
            label="+ Add cover photo"
            photo={draft.photo}
            height={200}
            photoHeight={104}
            onChange={(photo) => updateEditing({ photo })}
          />
          <TextField
            label="Recipe name"
            help={draft.name ? undefined : 'Required'}
            placeholder="e.g. Lentil soup"
            value={draft.name}
            onChangeText={(name) => updateEditing({ name })}
          />
          <TextField
            label="Servings"
            help="Used to scale your shopping list"
            inputMode="numeric"
            maxLength={3}
            value={draft.servings}
            onChangeText={(servings) => updateEditing({ servings })}
          />
          <TextField
            label="Total time in minutes"
            placeholder="Minutes"
            inputMode="numeric"
            maxLength={4}
            value={draft.minutes}
            onChangeText={(text) => updateEditing({ minutes: text.replace(/\D/g, '') })}
          />
          <ChipGroup
            title="Meal type"
            titleColor="textHeading"
            options={mealTypes}
            selected={draft.mealTypes}
            onPress={(type) => updateEditing({ mealTypes: toggle(draft.mealTypes, type) })}
          />
        </>
      )}
    </AddRecipeStep>
  );
}

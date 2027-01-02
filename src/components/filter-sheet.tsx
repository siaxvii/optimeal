import { useState } from 'react';

import { ChipGroup } from '@/components/chip-group';
import { Sheet } from '@/components/sheet';
import { ThemedText } from '@/components/themed-text';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { toggle, useOnboarding } from '@/hooks/use-onboarding';
import { useRecipePool } from '@/hooks/use-recipe';
import { dietNames, toggleDiet } from '@/lib/diets';
import { filterRecipes, noFilters, recipeSearch, type RecipeFilters } from '@/lib/recipe-filters';

const cuisines = [
  'Mediterranean', 'Mexican', 'Thai', 'Indian', 'Japanese', 'Italian', 'Chinese', 'Vietnamese',
  'Jamaican', 'Turkish', 'British', 'American',
];
const proteins: Record<string, number> = { Any: 0, '20 g or more': 20, '35 g or more': 35 };
const times: Record<string, number> = { '15 min': 15, '30 min': 30, '45 min': 45 };

const findLabel = (options: Record<string, number>, value: number) =>
  Object.keys(options).find((label) => options[label] === value) ?? '';

/** Changes apply when the button is pressed. Closing the sheet leaves the list as it was. */
export function FilterSheet({ onClose }: { onClose: () => void }) {
  const { answers } = useOnboarding();
  const search = recipeSearch.useValue();
  const [filters, setFilters] = useState(search.filters);
  const change = (changes: Partial<RecipeFilters>) => setFilters({ ...filters, ...changes });

  const pool = useRecipePool(search.sources);
  const count = filterRecipes(pool, { ...search, filters }).length;

  const handleShow = () => {
    recipeSearch.set({ filters });
    onClose();
  };

  return (
    <Sheet
      visible
      grabber
      title="Filter recipes"
      onClose={onClose}
      footer={
        <>
          <PrimaryButton
            label={`Show ${count} ${count === 1 ? 'recipe' : 'recipes'}`}
            onPress={handleShow}
          />
          <TextButton label="Clear filters" onPress={() => setFilters(noFilters)} />
        </>
      }>
      {answers.neverInclude.length > 0 && (
        <ThemedText type="bodyM" themeColor="textMuted">
          Your allergies stay filtered out.
        </ThemedText>
      )}
      <ChipGroup
        titleType="labelL"
        title="Diet"
        options={dietNames}
        selected={filters.diets}
        onPress={(diet) => change({ diets: toggleDiet(filters.diets, diet) })}
      />
      <ChipGroup
        titleType="labelL"
        title="Cuisine"
        options={cuisines}
        selected={filters.cuisines}
        onPress={(cuisine) => change({ cuisines: toggle(filters.cuisines, cuisine) })}
      />
      <ChipGroup
        titleType="labelL"
        title="Protein per serving"
        options={Object.keys(proteins)}
        selected={findLabel(proteins, filters.minProtein)}
        onPress={(label) => change({ minProtein: proteins[label] })}
      />
      <ChipGroup
        titleType="labelL"
        title="Total time"
        options={Object.keys(times)}
        selected={findLabel(times, filters.maxMinutes)}
        onPress={(label) =>
          change({ maxMinutes: filters.maxMinutes === times[label] ? 0 : times[label] })
        }
      />
    </Sheet>
  );
}

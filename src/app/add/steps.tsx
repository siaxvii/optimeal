import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AddRecipeStep } from '@/components/add-recipe-step';
import { ThemedText } from '@/components/themed-text';
import { ListRow } from '@/components/ui/list-row';
import { TextButton } from '@/components/ui/text-button';
import { findFoodPhoto } from '@/constants/foods';
import { useTheme } from '@/hooks/use-theme';
import { updateEditing, type DraftRecipe, type DraftStep } from '@/lib/cookbook';
import { getPhotoUri } from '@/lib/photos';
import { formatMinutes } from '@/lib/recipe-text';

const rowPadding = { paddingVertical: 10, paddingHorizontal: 10 };

function getStepPhoto(step: DraftStep, { ingredients }: DraftRecipe) {
  if (step.photo) return getPhotoUri(step.photo);
  const names = ingredients.filter((item) => step.uses.includes(item.id));
  return names.map((item) => findFoodPhoto(item.name)).find(Boolean);
}

function MoveRow({ title, onUp, onDown }: { title: string; onUp?: () => void; onDown?: () => void }) {
  const theme = useTheme();
  const moves = [
    { label: 'Up', onPress: onUp },
    { label: 'Down', onPress: onDown },
  ];

  return (
    <View
      style={[styles.moveRow, { backgroundColor: theme.bgSurface, borderColor: theme.lineSubtle }]}>
      <ThemedText type="labelL" themeColor="textInk" style={styles.moveTitle}>
        {title}
      </ThemedText>
      {moves.map(({ label, onPress }) => (
        <Pressable
          key={label}
          accessibilityRole="button"
          accessibilityLabel={`Move ${title} ${label.toLowerCase()}`}
          disabled={!onPress}
          hitSlop={8}
          onPress={onPress}
          style={({ pressed }) => [styles.move, (pressed || !onPress) && styles.dimmed]}>
          <ThemedText type="labelM" themeColor="textAccent">
            {label}
          </ThemedText>
        </Pressable>
      ))}
    </View>
  );
}

export default function StepsScreen() {
  const [isMoving, setIsMoving] = useState(false);

  const move = (steps: DraftStep[], from: number, to: number) => {
    const next = [...steps];
    const [step] = next.splice(from, 1);
    next.splice(to, 0, step);
    updateEditing({ steps: next });
  };

  return (
    <AddRecipeStep
      step={3}
      title="Cooking steps"
      next={{ label: 'Next: review', onPress: () => router.push('/add/review') }}>
      {(draft) => (
        <>
          {draft.steps.length === 0 && (
            <ThemedText type="bodyM" themeColor="textMuted">
              No steps yet. Short steps are easier to follow while you cook.
            </ThemedText>
          )}
          {draft.steps.map((step, index) => {
            const title = `${index + 1}. ${step.title || 'Untitled step'}`;
            if (isMoving) {
              return (
                <MoveRow
                  key={step.id}
                  title={title}
                  onUp={index > 0 ? () => move(draft.steps, index, index - 1) : undefined}
                  onDown={
                    index < draft.steps.length - 1
                      ? () => move(draft.steps, index, index + 1)
                      : undefined
                  }
                />
              );
            }
            return (
              <ListRow
                key={step.id}
                padding={rowPadding}
                title={title}
                detail={
                  step.timer ? `${formatMinutes(step.timer)} timer` : step.photo ? 'Photo added' : 'No timer'
                }
                photo={getStepPhoto(step, draft)}
                action="Edit"
                onPress={() => router.push(`/add/step/${step.id}`)}
              />
            );
          })}
          <TextButton label="+ Add step" onPress={() => router.push('/add/step/new')} />
          {draft.steps.length > 1 && (
            <TextButton
              label={isMoving ? 'Done moving' : 'Change step order'}
              onPress={() => setIsMoving(!isMoving)}
            />
          )}
        </>
      )}
    </AddRecipeStep>
  );
}

const styles = StyleSheet.create({
  moveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 66,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderRadius: 8,
  },
  moveTitle: {
    flex: 1,
  },
  move: {
    paddingVertical: 10,
  },
  dimmed: {
    opacity: 0.4,
  },
});

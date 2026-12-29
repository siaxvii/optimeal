import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { NotFound } from '@/components/not-found';
import { Screen } from '@/components/screen';
import { Sheet } from '@/components/sheet';
import { ThemedText } from '@/components/themed-text';
import { Banner } from '@/components/ui/banner';
import { Chip } from '@/components/ui/chip';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { TextField } from '@/components/ui/text-field';
import { useCookingRecipe } from '@/hooks/use-cooking-recipe';
import { cookbook } from '@/lib/cookbook';
import { clearCooking } from '@/lib/cooking';

function NoteSheet({ recipeId, onClose }: { recipeId: string; onClose: () => void }) {
  const { notes } = cookbook.get();
  const [note, setNote] = useState(notes[recipeId] ?? '');

  const handleSave = () => {
    cookbook.set({ notes: { ...cookbook.get().notes, [recipeId]: note.trim() } });
    onClose();
  };

  return (
    <Sheet
      visible
      title="Add a note"
      onClose={onClose}
      footer={
        <>
          <PrimaryButton label="Save note" onPress={handleSave} />
          <TextButton label="Cancel" onPress={onClose} />
        </>
      }>
      <TextField
        label="For next time"
        help="Shown on the recipe"
        placeholder="e.g. Use less salt"
        multiline
        autoFocus
        value={note}
        onChangeText={setNote}
      />
    </Sheet>
  );
}

export default function FinishedScreen() {
  const recipe = useCookingRecipe();
  const { ratings, notes } = cookbook.useValue();
  const [isWriting, setIsWriting] = useState(false);
  const id = recipe?.id;

  // Timers keep running until here, because Back still goes to the last step.
  const handleDone = () => {
    if (id) clearCooking(id);
    router.dismissTo('/week');
  };

  if (!recipe || !id) return <NotFound what="recipe" />;

  return (
    <Screen
      contentStyle={styles.content}
      footer={
        <>
          <PrimaryButton label="Back to this week" onPress={handleDone} />
          <TextButton
            label={notes[id] ? 'Edit your note' : 'Add a note for next time'}
            onPress={() => setIsWriting(true)}
          />
        </>
      }>
      {recipe.photo ? <Image source={recipe.photo} style={styles.photo} /> : null}
      <ThemedText type="displayL" themeColor="textHeading" accessibilityRole="header">
        Dinner’s ready
      </ThemedText>
      <ThemedText type="bodyL" themeColor="textMuted">
        Would you cook this again?
      </ThemedText>
      <View style={styles.chips}>
        {['Yes', 'Maybe', 'No'].map((answer) => (
          <Chip
            key={answer}
            label={answer}
            selected={ratings[id] === answer}
            onPress={() => cookbook.set({ ratings: { ...ratings, [id]: answer } })}
          />
        ))}
      </View>
      <View style={styles.banner}>
        <Banner title="Leftovers" body="Get them in the fridge within 2 hours." />
      </View>
      {isWriting && <NoteSheet recipeId={id} onClose={() => setIsWriting(false)} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'center',
    paddingTop: 56,
  },
  photo: {
    width: 260,
    height: 260,
    borderRadius: 130,
  },
  chips: {
    flexDirection: 'row',
    gap: 8,
  },
  banner: {
    alignSelf: 'stretch',
  },
});

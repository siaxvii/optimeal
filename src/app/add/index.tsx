import { router } from 'expo-router';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Banner } from '@/components/ui/banner';
import { ListRow } from '@/components/ui/list-row';
import { TextButton } from '@/components/ui/text-button';
import { cookbook, emptyDraft, startEditing } from '@/lib/cookbook';
import { goBack } from '@/lib/navigation';

export default function AddRecipeScreen() {
  const { editing } = cookbook.useValue();
  const hasUnsaved =
    editing !== null &&
    (editing.name !== '' || editing.ingredients.length > 0 || editing.steps.length > 0);

  const handleType = () => {
    startEditing(emptyDraft());
    router.push('/add/basics');
  };

  return (
    <Screen
      contentStyle={{ gap: 10 }}
      footer={<TextButton label="Cancel" onPress={() => goBack('/cookbook')} />}>
      <ThemedText type="displayL" themeColor="textHeading" accessibilityRole="header">
        Add a recipe
      </ThemedText>
      <ThemedText type="bodyM" themeColor="textMuted">
        How do you want to add it?
      </ThemedText>
      {hasUnsaved && (
        <ListRow
          title={`Continue ${editing.name || 'your recipe'}`}
          detail="You haven’t saved it yet"
          onPress={() => router.push('/add/basics')}
        />
      )}
      <ListRow
        title="Paste a link"
        detail="From a recipe blog or website"
        onPress={() => router.push('/add/link')}
      />
      <ListRow
        title="Paste the text"
        detail="From a caption or a message"
        onPress={() => router.push('/add/text')}
      />
      <ListRow title="Type it in" detail="Start from a blank recipe" onPress={handleType} />
      {/* TODO: Figma says to share the page straight to OptiMeal. That needs a share extension. */}
      <Banner
        title="Tip"
        body="Found it in your browser? Copy the page’s link, then paste it here."
      />
    </Screen>
  );
}

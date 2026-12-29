import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { NotFound } from '@/components/not-found';
import { Screen } from '@/components/screen';
import { StepTimer } from '@/components/step-timer';
import { ThemedText } from '@/components/themed-text';
import { Banner } from '@/components/ui/banner';
import { PrimaryButton } from '@/components/ui/primary-button';
import { ProgressBar } from '@/components/ui/progress-bar';
import { TextButton } from '@/components/ui/text-button';
import { useCookingRecipe } from '@/hooks/use-cooking-recipe';
import { useTheme } from '@/hooks/use-theme';
import { goBack } from '@/lib/navigation';
import { getStepRest } from '@/lib/recipe-text';

/** Longer titles are smaller, so all of it fits. Titles are never cut off. */
const bigTitle = 60;

export default function CookStepScreen() {
  const params = useLocalSearchParams<{ step: string }>();
  const recipe = useCookingRecipe();
  const theme = useTheme();

  const number = Number(params.step);
  const step = recipe?.steps[number - 1];
  if (!recipe || !step) return <NotFound what="step" />;

  const { id } = recipe;
  const total = recipe.steps.length;
  const isLast = number === total;
  const rest = getStepRest(step);

  return (
    <Screen
      footer={
        <>
          <PrimaryButton
            label={isLast ? 'Finish cooking' : 'Next step'}
            onPress={() =>
              router.push(isLast ? `/cook/${id}/finished` : `/cook/${id}/step/${number + 1}`)
            }
          />
          {number > 1 && (
            <TextButton
              label="Previous step"
              onPress={() => goBack(`/cook/${id}/step/${number - 1}`)}
            />
          )}
        </>
      }>
      <ProgressBar step={number} total={total} />
      <View style={styles.row}>
        <ThemedText type="labelL" themeColor="textAccent">
          Step {number} of {total}
        </ThemedText>
        <Pressable
          accessibilityRole="button"
          hitSlop={12}
          onPress={() => router.dismissTo(`/recipe/${id}`)}
          style={({ pressed }) => pressed && styles.pressed}>
          <ThemedText type="labelL" themeColor="textMuted">
            Exit
          </ThemedText>
        </Pressable>
      </View>
      {step.photo ? (
        <Image source={step.photo} style={[styles.photo, { height: step.photoHeight }]} />
      ) : null}
      <ThemedText
        type={step.title.length > bigTitle ? 'titleM' : 'displayL'}
        themeColor="textHeading"
        accessibilityRole="header">
        {step.title}
      </ThemedText>
      {rest ? (
        <ThemedText type="bodyL" themeColor="textInk" style={styles.detail}>
          {rest}
        </ThemedText>
      ) : null}
      {step.ingredients.length > 0 && (
        <View style={[styles.ingredients, { borderColor: theme.lineSubtle }]}>
          {step.ingredients.map(({ name, amount }) => (
            <View key={name} accessible style={styles.ingredient}>
              <ThemedText type="bodyL" themeColor="textInk" style={styles.name}>
                {name}
              </ThemedText>
              <ThemedText type="labelM" themeColor="textMuted" style={styles.amount}>
                {amount}
              </ThemedText>
            </View>
          ))}
        </View>
      )}
      <StepTimer key={number} recipeId={id} number={number} step={step} />
      {step.tip && <Banner {...step.tip} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  photo: {
    width: '100%',
    borderRadius: 20,
  },
  // Bigger than other text, so it can be read from the counter.
  detail: {
    fontSize: 18,
    lineHeight: 27,
  },
  ingredients: {
    gap: 8,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
  },
  ingredient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  name: {
    flex: 1,
  },
  amount: {
    flexShrink: 1,
    maxWidth: '45%',
    textAlign: 'right',
  },
  pressed: {
    opacity: 0.7,
  },
});

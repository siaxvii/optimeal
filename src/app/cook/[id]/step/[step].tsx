import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { NotFound } from '@/components/not-found';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { TimerRow } from '@/components/timer-row';
import { Banner } from '@/components/ui/banner';
import { IngredientRow } from '@/components/ui/ingredient-row';
import { PrimaryButton } from '@/components/ui/primary-button';
import { ProgressBar } from '@/components/ui/progress-bar';
import { TextButton } from '@/components/ui/text-button';
import { useCookingRecipe } from '@/hooks/use-cooking-recipe';
import { goBack } from '@/lib/navigation';

export default function CookStepScreen() {
  const params = useLocalSearchParams<{ step: string }>();
  const recipe = useCookingRecipe();
  const [done, setDone] = useState<string[]>([]);

  const number = Number(params.step);
  const step = recipe?.steps[number - 1];
  if (!recipe || !step) return <NotFound what="step" />;

  const { id } = recipe;
  const total = recipe.steps.length;
  const isLast = number === total;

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
      <ThemedText type="displayL" themeColor="textHeading" accessibilityRole="header">
        {step.title}
      </ThemedText>
      {step.detail ? (
        <ThemedText type="titleM" themeColor="textInk">
          {step.detail}
        </ThemedText>
      ) : null}
      {step.ingredients.length > 0 && (
        <View>
          {step.ingredients.map((item) => (
            <IngredientRow
              key={item.name}
              compact
              name={item.name}
              amount={item.amount}
              checked={done.includes(item.name)}
              onPress={() =>
                setDone(
                  done.includes(item.name)
                    ? done.filter((name) => name !== item.name)
                    : [...done, item.name]
                )
              }
            />
          ))}
        </View>
      )}
      <TimerRow recipeId={id} number={number} timer={step.timer} />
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
  pressed: {
    opacity: 0.7,
  },
});

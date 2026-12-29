import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import type { RecipeStep } from '@/lib/recipe';
import { getStepRest } from '@/lib/recipe-text';

/** The title of a step. Tapping it shows the rest of the step. */
export function StepCard({ number, step }: { number: number; step: RecipeStep }) {
  const theme = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const rest = getStepRest(step);

  return (
    <Pressable
      accessibilityRole={rest ? 'button' : undefined}
      aria-expanded={rest ? isOpen : undefined}
      disabled={!rest}
      onPress={() => setIsOpen(!isOpen)}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: theme.bgSurface, borderColor: theme.lineSubtle },
        pressed && styles.pressed,
      ]}>
      <ThemedText type="titleM" themeColor="textAccent" style={styles.number}>
        {number}
      </ThemedText>
      <View style={styles.text}>
        <ThemedText type="labelL" themeColor="textInk">
          {step.title}
        </ThemedText>
        {isOpen && (
          <Animated.View entering={FadeIn.duration(220)}>
            <ThemedText type="bodyL" themeColor="textInk">
              {rest}
            </ThemedText>
          </Animated.View>
        )}
        {(step.duration || rest) ? (
          <View style={styles.meta}>
            <ThemedText type="bodyM" themeColor="textMuted" style={styles.duration}>
              {step.duration}
            </ThemedText>
            {rest !== '' && (
              <ThemedText type="labelM" themeColor="textAccent">
                {isOpen ? 'Show less' : 'Read more'}
              </ThemedText>
            )}
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: 24,
    padding: 14,
    borderWidth: 1,
    borderRadius: 16,
  },
  // Keeps the titles in line, because a 1 is narrower than a 2.
  number: {
    minWidth: 13,
  },
  text: {
    flex: 1,
    gap: 6,
    paddingTop: 2,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  duration: {
    flex: 1,
  },
  pressed: {
    opacity: 0.7,
  },
});

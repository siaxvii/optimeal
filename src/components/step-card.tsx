import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import type { RecipeStep } from '@/lib/recipe';

export function StepCard({ number, step }: { number: number; step: RecipeStep }) {
  const theme = useTheme();

  return (
    <View
      style={[styles.card, { backgroundColor: theme.bgSurface, borderColor: theme.lineSubtle }]}>
      <ThemedText type="titleM" themeColor="textAccent" style={styles.number}>
        {number}
      </ThemedText>
      <View style={styles.text}>
        <ThemedText type="labelL" themeColor="textInk">
          {step.title}
        </ThemedText>
        {step.duration ? (
          <ThemedText type="bodyM" themeColor="textMuted">
            {step.duration}
          </ThemedText>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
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
    gap: 2,
  },
});

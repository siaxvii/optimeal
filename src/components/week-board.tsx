import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const mealsPerDay = 3;
/** Each meal starts a little after the one above it, in milliseconds. */
const mealDelay = 25;

const mealSheet = require('@/assets/images/welcome/meal-sheet.png');

/** Column and row of each dish in meal-sheet.png. The order repeats every three days. */
const dishes = [
  [0, 0],
  [2, 1],
  [1, 3],
  [1, 1],
  [0, 3],
  [2, 0],
  [2, 2],
  [1, 0],
  [0, 2],
];

type WeekBoardProps = {
  /** How many of the 21 meals to show, starting with Monday. */
  filled: number;
  /** How long a meal takes to appear, in milliseconds. */
  duration: number;
};

/** Seven days with three meals each. Meals grow into place as they are filled in. */
export function WeekBoard({ filled, duration }: WeekBoardProps) {
  const theme = useTheme();

  return (
    <View
      aria-hidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.board, { backgroundColor: theme.brandPine }]}>
      {days.map((day, dayIndex) => (
        <View key={dayIndex} style={styles.day}>
          <ThemedText type="labelM" style={[styles.label, { color: theme.brandMint }]}>
            {day}
          </ThemedText>
          <View style={styles.meals}>
            {Array.from({ length: mealsPerDay }, (_, mealIndex) => {
              const index = dayIndex * mealsPerDay + mealIndex;
              const [column, row] = dishes[index % dishes.length];
              const isFilled = index < filled;
              return (
                <View key={mealIndex} style={styles.slot}>
                  <View style={[styles.empty, { backgroundColor: theme.brandPrimary }]} />
                  <Animated.View
                    style={[
                      styles.meal,
                      {
                        opacity: isFilled ? 1 : 0,
                        // 16pt growing to 44pt in Figma.
                        transform: [{ scale: isFilled ? 1 : 16 / 44 }],
                        transitionProperty: ['opacity', 'transform'],
                        transitionDuration: duration,
                        transitionDelay: duration && mealIndex * mealDelay,
                        transitionTimingFunction: 'ease-out',
                      },
                    ]}>
                    <Image
                      source={mealSheet}
                      contentFit="fill"
                      style={[
                        styles.photo,
                        { left: `${-14.1 - 128.205 * column}%`, top: `${-14.1 - 128.205 * row}%` },
                      ]}
                    />
                  </Animated.View>
                </View>
              );
            })}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  board: {
    flexDirection: 'row',
    gap: 4,
    paddingTop: 20,
    paddingHorizontal: 13,
    paddingBottom: 30,
    borderRadius: 28,
  },
  day: {
    flex: 1,
    gap: 12,
  },
  label: {
    textAlign: 'center',
  },
  meals: {
    gap: 16,
  },
  slot: {
    aspectRatio: 1,
  },
  empty: {
    ...StyleSheet.absoluteFill,
    borderRadius: 100,
    opacity: 0.45,
  },
  meal: {
    ...StyleSheet.absoluteFill,
    borderRadius: 100,
    overflow: 'hidden',
  },
  photo: {
    position: 'absolute',
    width: '384.62%',
    height: '512.82%',
  },
});

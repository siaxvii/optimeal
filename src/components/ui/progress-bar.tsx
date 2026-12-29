import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

type ProgressBarProps = {
  /** The current step, starting at 1. */
  step: number;
  total: number;
  gap?: number;
};

export function ProgressBar({ step, total, gap = 6 }: ProgressBarProps) {
  const theme = useTheme();

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`Step ${step} of ${total}`}
      accessibilityValue={{ min: 0, max: total, now: step }}
      style={[styles.bar, { gap }]}>
      {Array.from({ length: total }, (_, index) => (
        <View
          key={index}
          style={[
            styles.segment,
            { backgroundColor: index < step ? theme.brandPrimary : theme.lineTrack },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
  },
  segment: {
    flex: 1,
    height: 6,
    borderRadius: 3,
  },
});

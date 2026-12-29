import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';

import { Icon } from './icon';
import { ProgressBar } from './progress-bar';

type OnboardingHeaderProps = {
  step: number;
  total?: number;
  onBack?: () => void;
};

export function OnboardingHeader({ step, total = 8, onBack }: OnboardingHeaderProps) {
  return (
    <View style={styles.header}>
      <View style={styles.steps}>
        <ProgressBar step={step} total={total} gap={4} />
      </View>
      <ThemedText type="caption" themeColor="textMuted">
        {step} of {total}
      </ThemedText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back"
        onPress={onBack}
        style={({ pressed }) => [styles.back, pressed && styles.pressed]}>
        <Icon name="back" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  steps: {
    flex: 1,
    marginLeft: 24,
  },
  // A 44pt touch target. The arrow lines up with the screen margin.
  back: {
    position: 'absolute',
    left: -19,
    top: -14,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});

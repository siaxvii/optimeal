import { Pressable, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

type ToggleRowProps = {
  title: string;
  detail?: string;
  on: boolean;
  onChange?: (on: boolean) => void;
};

export function ToggleRow({ title, detail, on, onChange }: ToggleRowProps) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: on }}
      onPress={() => onChange?.(!on)}
      style={styles.row}>
      <View style={styles.text}>
        <ThemedText type="labelL" themeColor="textInk">
          {title}
        </ThemedText>
        {detail ? (
          <ThemedText type="bodyM" themeColor="textMuted">
            {detail}
          </ThemedText>
        ) : null}
      </View>
      <View
        style={[styles.track, { backgroundColor: on ? theme.brandPrimary : theme.lineStrong }]}>
        <Animated.View style={[styles.knob, { transform: [{ translateX: on ? 20 : 0 }] }]} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  track: {
    width: 52,
    height: 32,
    padding: 3,
    borderRadius: 16,
  },
  knob: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#ffffff',
    transitionProperty: 'transform',
    transitionDuration: 150,
  },
});

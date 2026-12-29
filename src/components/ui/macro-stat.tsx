import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import type { ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const macroColors = {
  protein: 'macroProtein',
  carbs: 'macroCarbs',
  fat: 'macroFat',
} as const satisfies Record<string, ThemeColor>;

type MacroStatProps = {
  value: string;
  label: string;
  /** Share of the daily goal, from 0 to 1. */
  progress: number;
  macro?: keyof typeof macroColors;
};

export function MacroStat({ value, label, progress, macro = 'protein' }: MacroStatProps) {
  const theme = useTheme();
  const percent = Math.min(Math.max(progress, 0), 1) * 100;

  return (
    <View style={styles.stat}>
      <ThemedText type="titleM" themeColor="textInk">
        {value}
      </ThemedText>
      <ThemedText type="caption" themeColor="textMuted">
        {label}
      </ThemedText>
      <View style={[styles.track, { backgroundColor: theme.lineSoft }]}>
        <View
          style={[
            styles.fill,
            { width: `${percent}%`, backgroundColor: theme[macroColors[macro]] },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stat: {
    minWidth: 108,
    gap: 4,
  },
  track: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 3,
  },
});

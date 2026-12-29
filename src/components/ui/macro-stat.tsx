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
  /** Share of the daily goal, from 0 to 1. Shows a bar when set. */
  progress?: number;
  macro?: keyof typeof macroColors;
};

export function MacroStat({ value, label, progress, macro = 'protein' }: MacroStatProps) {
  const theme = useTheme();

  return (
    <View style={[styles.stat, progress !== undefined && styles.withBar]}>
      <ThemedText type="titleM" themeColor="textInk">
        {value}
      </ThemedText>
      <ThemedText type="caption" themeColor="textMuted">
        {label}
      </ThemedText>
      {progress !== undefined && (
        <View style={[styles.track, { backgroundColor: theme.lineSoft }]}>
          <View
            style={[
              styles.fill,
              {
                width: `${Math.min(Math.max(progress, 0), 1) * 100}%`,
                backgroundColor: theme[macroColors[macro]],
              },
            ]}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  stat: {
    flex: 1,
    gap: 4,
  },
  withBar: {
    minWidth: 90,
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

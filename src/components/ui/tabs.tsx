import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

type TabItemProps = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
};

export function TabItem({ label, selected = false, onPress }: TabItemProps) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="tab"
      aria-selected={selected}
      onPress={onPress}
      style={styles.tab}>
      <ThemedText type="labelM" themeColor={selected ? 'textInk' : 'textMuted'}>
        {label}
      </ThemedText>
      <View style={[styles.indicator, selected && { backgroundColor: theme.brandPrimary }]} />
    </Pressable>
  );
}

type TabsProps<T extends string> = {
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
};

/** Underlined tabs for picking one option, such as Ingredients or Steps. */
export function Tabs<T extends string>({ options, value, onChange }: TabsProps<T>) {
  const theme = useTheme();

  return (
    <View
      accessibilityRole="tablist"
      style={[styles.tabs, { borderBottomColor: theme.lineSubtle }]}>
      {options.map((option) => (
        <TabItem
          key={option}
          label={option}
          selected={option === value}
          onPress={() => onChange(option)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: {
    flexDirection: 'row',
    gap: 24,
    borderBottomWidth: 1,
  },
  tab: {
    alignItems: 'center',
    gap: 6,
    paddingTop: 16,
  },
  indicator: {
    alignSelf: 'stretch',
    height: 4,
    borderRadius: 2,
  },
});

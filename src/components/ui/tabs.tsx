import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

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
  /** For more tabs than fit. They scroll sideways, up to the edges of the screen. */
  scrolls?: boolean;
};

/** Underlined tabs for picking one option, such as Ingredients or Steps. */
export function Tabs<T extends string>({ options, value, onChange, scrolls }: TabsProps<T>) {
  const theme = useTheme();

  const items = (
    <View
      accessibilityRole="tablist"
      style={[styles.tabs, scrolls && styles.wide, { borderBottomColor: theme.lineSubtle }]}>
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

  if (!scrolls) return items;
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroller}
      contentContainerStyle={styles.scrollContent}>
      {items}
    </ScrollView>
  );
}

/** The side padding of the screens with scrolling tabs. */
const edge = 16;

const styles = StyleSheet.create({
  tabs: {
    flexDirection: 'row',
    gap: 24,
    borderBottomWidth: 1,
  },
  scroller: {
    flexGrow: 0,
    marginHorizontal: -edge,
  },
  scrollContent: {
    flexGrow: 1,
  },
  wide: {
    flexGrow: 1,
    paddingHorizontal: edge,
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

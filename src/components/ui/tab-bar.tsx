import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

import { Icon, type IconName } from './icon';

const tabs = [
  { name: 'Week', icon: 'calendar-days' },
  { name: 'Recipes', icon: 'book-open' },
  { name: 'Cookbook', icon: 'bookmark' },
  { name: 'Shopping', icon: 'basket' },
] as const satisfies { name: string; icon: IconName }[];

export type TabName = (typeof tabs)[number]['name'];

type TabBarProps = {
  active: TabName;
  onChange?: (tab: TabName) => void;
};

export function TabBar({ active, onChange }: TabBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      accessibilityRole="tablist"
      style={[
        styles.bar,
        {
          backgroundColor: theme.bgSurface,
          borderTopColor: theme.lineSubtle,
          paddingBottom: Math.max(insets.bottom, 12),
        },
      ]}>
      {tabs.map(({ name, icon }) => {
        const color = name === active ? 'textAccent' : 'textMuted';
        return (
          <Pressable
            key={name}
            accessibilityRole="tab"
            accessibilityState={{ selected: name === active }}
            onPress={() => onChange?.(name)}
            style={styles.tab}>
            <Icon name={icon} color={color} />
            <ThemedText type="caption" themeColor={color}>
              {name}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    minHeight: 84,
    paddingTop: 12,
    paddingHorizontal: 20,
    borderTopWidth: 1,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
});

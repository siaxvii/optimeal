import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { slideTiming } from '@/components/slide-switch';
import { ThemedText } from '@/components/themed-text';
import { BrandFonts } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { Icon, type IconName } from './icon';

const tabs = [
  { name: 'Week', icon: 'calendar-days', activeIcon: 'calendar-days-bold' },
  { name: 'Recipes', icon: 'book-open', activeIcon: 'book-open-bold' },
  { name: 'Cookbook', icon: 'bookmark', activeIcon: 'bookmark-bold' },
  { name: 'Shopping', icon: 'basket', activeIcon: 'basket-bold' },
] as const satisfies { name: string; icon: IconName; activeIcon: IconName }[];

type Tab = (typeof tabs)[number];
export type TabName = Tab['name'];

type TabBarProps = {
  active: TabName;
  onChange?: (tab: TabName) => void;
};

type TabButtonProps = { tab: Tab; isActive: boolean; onPress: () => void };

/** Has a grey and a thicker green version on top of each other, so one can fade into the other. */
function TabButton({ tab: { name, icon, activeIcon }, isActive, onPress }: TabButtonProps) {
  const progress = useSharedValue(isActive ? 1 : 0);

  useEffect(() => {
    progress.set(withTiming(isActive ? 1 : 0, slideTiming));
  }, [isActive, progress]);

  const activeStyle = useAnimatedStyle(() => ({ opacity: progress.get() }));
  const restStyle = useAnimatedStyle(() => ({ opacity: 1 - progress.get() }));

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={name}
      aria-selected={isActive}
      onPress={onPress}
      style={styles.tab}>
      <Animated.View style={[styles.version, restStyle]}>
        <Icon name={icon} color="textMuted" />
        <ThemedText type="caption" themeColor="textMuted">
          {name}
        </ThemedText>
      </Animated.View>
      <Animated.View aria-hidden style={[styles.version, styles.onTop, activeStyle]}>
        <Icon name={activeIcon} color="textAccent" />
        <ThemedText type="caption" themeColor="textAccent" style={styles.activeLabel}>
          {name}
        </ThemedText>
      </Animated.View>
    </Pressable>
  );
}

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
      {tabs.map((tab) => (
        <TabButton
          key={tab.name}
          tab={tab}
          isActive={tab.name === active}
          onPress={() => onChange?.(tab.name)}
        />
      ))}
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
  },
  version: {
    alignItems: 'center',
    gap: 4,
  },
  onTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  activeLabel: {
    fontFamily: BrandFonts.bold,
    fontSize: 13,
  },
});

import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';

import { TabBar, type TabName } from '@/components/ui/tab-bar';

const routes = {
  Week: 'week',
  Recipes: 'recipes',
  Cookbook: 'cookbook',
  Shopping: 'shopping',
} as const satisfies Record<TabName, string>;
const names = Object.keys(routes) as TabName[];

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

function AppTabBar({ state, emitter, navigateToTab }: TabBarProps) {
  const current = state.routes[state.index];
  const active = names.find((name) => routes[name] === current.name) ?? 'Week';

  const handleChange = (name: TabName) => {
    const route = state.routes.find((item) => item.name === routes[name]);
    if (!route) return;
    const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
    if (route.key !== current.key && !event.defaultPrevented) navigateToTab(route.key);
  };

  return <TabBar active={active} onChange={handleChange} />;
}

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <AppTabBar {...props} />}
      screenOptions={{ headerShown: false, tabBarHideOnKeyboard: true }}>
      {names.map((name) => (
        <Tabs.Screen key={name} name={routes[name]} options={{ title: name }} />
      ))}
    </Tabs>
  );
}

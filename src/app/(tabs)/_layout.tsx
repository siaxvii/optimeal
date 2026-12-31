import { router, Tabs } from 'expo-router';
import { useEffect, type ComponentProps } from 'react';
import { Easing } from 'react-native';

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

type TabOptions = Exclude<
  NonNullable<ComponentProps<typeof Tabs>['screenOptions']>,
  (...args: never[]) => unknown
>;

/**
 * The next screen pushes in while it fades over the last one. Both are solid around the middle, so
 * the background never shows through.
 */
const transition: TabOptions = {
  animation: 'shift',
  transitionSpec: {
    animation: 'timing',
    config: { duration: 320, easing: Easing.out(Easing.cubic) },
  },
  sceneStyleInterpolator: ({ current: { progress } }) => ({
    sceneStyle: {
      opacity: progress.interpolate({
        inputRange: [-1, -0.4, 0.4, 1],
        outputRange: [0, 1, 1, 0],
      }),
      transform: [
        {
          translateX: progress.interpolate({ inputRange: [-1, 0, 1], outputRange: [-64, 0, 64] }),
        },
      ],
    },
  }),
};

/** Lets the first tab appear before the others are made. */
const preloadDelay = 800;

export default function TabLayout() {
  // Otherwise a tab is made while it slides in for the first time, and that stutters.
  useEffect(() => {
    const timer = setTimeout(() => {
      for (const name of names) router.prefetch(`/${routes[name]}`);
    }, preloadDelay);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Tabs
      tabBar={(props) => <AppTabBar {...props} />}
      screenOptions={{ headerShown: false, ...transition, tabBarHideOnKeyboard: true }}>
      <Tabs.Screen name="week" options={{ title: 'Week' }} />
      {/* Part of the week, so it has no tab of its own. */}
      <Tabs.Screen name="our-week" options={{ title: 'Our week', href: null }} />
      <Tabs.Screen name="recipes" options={{ title: 'Recipes' }} />
      <Tabs.Screen name="cookbook" options={{ title: 'Cookbook' }} />
      <Tabs.Screen name="shopping" options={{ title: 'Shopping' }} />
    </Tabs>
  );
}

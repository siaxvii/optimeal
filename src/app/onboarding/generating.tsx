import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText, type ThemedTextProps } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { WeekBoard } from '@/components/week-board';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useOnboarding } from '@/hooks/use-onboarding';

const totalMeals = 21;
const stages = [
  { filled: 3, status: 'Starting with Monday' },
  { filled: 10, status: 'Filling in Thursday' },
  { filled: 17, status: 'Almost at the weekend' },
  { filled: totalMeals, status: 'Your shopping list is ready too' },
];
const lastStage = stages.length - 1;

/** From the Figma prototype: each stage waits a moment, then animates to the next. */
const stageDelay = 150;
const stageDuration = 700;

// TODO: Follow the real progress once meals are generated. For now the stages run on a timer.
function useStage() {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    if (stage === lastStage) return;
    const wait = stage === 0 ? stageDelay : stageDuration + stageDelay;
    const timer = setTimeout(() => setStage(stage + 1), wait);
    return () => clearTimeout(timer);
  }, [stage]);

  return stage;
}

export default function GeneratingScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const { answers } = useOnboarding();
  const phoneReducesMotion = useReducedMotion();
  const stage = useStage();

  const isReady = stage === lastStage;
  const duration = (answers.comfort.reduceMotion ?? phoneReducesMotion) ? 0 : stageDuration;

  useEffect(() => {
    if (isReady) AccessibilityInfo.announceForAccessibility('Your week is ready');
  }, [isReady]);

  const handleCancel = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/onboarding/review');
  };

  // TODO: Open the week plan once it exists.
  const handleSeeWeek = () => {
    if (router.canDismiss()) router.dismissAll();
    router.replace('/home');
  };

  return (
    <ThemedView type="bgCanvas" style={styles.screen}>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      <ScrollView
        style={styles.screen}
        contentContainerStyle={[styles.content, { paddingTop: Math.max(insets.top, 16) + 37 }]}>
        <View style={styles.title}>
          <Crossfade
            type="displayL"
            themeColor="textHeading"
            accessibilityRole="header"
            texts={['Putting your week together', 'Your week is ready']}
            current={isReady ? 1 : 0}
            duration={duration}
          />
        </View>
        <WeekBoard filled={stages[stage].filled} duration={duration} />
        <View style={styles.progress}>
          <Crossfade
            type="displayXXL"
            themeColor="textHeading"
            texts={stages.map(({ filled }) => `${filled} of ${totalMeals}`)}
            current={stage}
            duration={duration}
          />
          <Crossfade
            type="bodyL"
            themeColor="textMuted"
            texts={stages.map(({ status }) => status)}
            current={stage}
            duration={duration}
          />
        </View>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 36) }]}>
        {isReady ? (
          <PrimaryButton label="See my week" onPress={handleSeeWeek} />
        ) : (
          <TextButton label="Cancel" onPress={handleCancel} />
        )}
      </View>
    </ThemedView>
  );
}

type CrossfadeProps = Omit<ThemedTextProps, 'children' | 'style'> & {
  texts: string[];
  current: number;
  duration: number;
};

/** Fades from one text to the next in the same place. */
function Crossfade({ texts, current, duration, ...textProps }: CrossfadeProps) {
  return (
    <View>
      {texts.map((text, index) => {
        const isCurrent = index === current;
        return (
          <Animated.View
            key={text}
            aria-hidden={!isCurrent}
            importantForAccessibility={isCurrent ? 'auto' : 'no-hide-descendants'}
            style={[
              !isCurrent && styles.hiddenText,
              {
                opacity: isCurrent ? 1 : 0,
                transitionProperty: 'opacity',
                transitionDuration: duration,
                transitionTimingFunction: 'ease-in-out',
              },
            ]}>
            <ThemedText {...textProps} style={styles.text}>
              {text}
            </ThemedText>
          </Animated.View>
        );
      })}
    </View>
  );
}

// Keeps the phone layout on tablets and the web.
const column = { width: '100%', maxWidth: 480, alignSelf: 'center' } as const;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    ...column,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  title: {
    // Room for two lines, so the board stays put when the title gets shorter.
    minHeight: 64,
    marginBottom: 48,
    paddingHorizontal: 8,
  },
  progress: {
    gap: 7,
    marginTop: 44,
  },
  text: {
    textAlign: 'center',
  },
  hiddenText: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  footer: {
    ...column,
    paddingTop: 8,
    paddingHorizontal: 24,
  },
});

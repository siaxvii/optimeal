import { router, useLocalSearchParams } from 'expo-router';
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
import { useWeek } from '@/hooks/use-week';
import { useTopInset } from '@/hooks/use-top-inset';
import { goBack, openWeek } from '@/lib/navigation';
import { getPlanOptions, planWeek } from '@/lib/planner';
import { countMatches } from '@/lib/week';

const boardMeals = 21;
/** How much of the week is filled at each stage. In Figma this is 3, 10, 17 and 21 meals. */
const stages = [
  { share: 3 / 21, status: 'Starting with Monday' },
  { share: 10 / 21, status: 'Filling in Thursday' },
  { share: 17 / 21, status: 'Almost at the weekend' },
  { share: 1, status: 'Your shopping list is ready too' },
];
const lastStage = stages.length - 1;

/** From the Figma prototype: each stage waits a moment, then animates to the next. */
const stageDelay = 150;
const stageDuration = 700;

// The meals are picked in an instant. The stages run on a timer.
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
  const top = useTopInset();
  const colorScheme = useColorScheme();
  const { answers } = useOnboarding();
  const { key } = useWeek();
  // "prep" opens the prep day after the week is planned.
  const { next } = useLocalSearchParams<{ next?: 'prep' }>();
  const phoneReducesMotion = useReducedMotion();
  const stage = useStage();

  const [{ found, total, kept }] = useState(() => {
    const options = getPlanOptions(key);
    return { ...countMatches(answers, options), kept: Object.keys(options.keep ?? {}).length };
  });
  const isShort = found < total;
  const counts = stages.map(({ share }) => Math.min(Math.round(share * total), found) - Math.round(share * kept));
  const isReady = stage === lastStage && !isShort;
  const duration = (answers.comfort.reduceMotion ?? phoneReducesMotion) ? 0 : stageDuration;

  useEffect(() => {
    if (isReady) AccessibilityInfo.announceForAccessibility('Your week is ready');
  }, [isReady]);

  // Asks what to do when there are not enough recipes to fill the week.
  useEffect(() => {
    if (isShort && stage === lastStage - 1) router.replace('/plan/few-matches');
  }, [isShort, stage]);

  const handleSeeWeek = () => {
    planWeek(key, answers);
    openWeek();
    if (next === 'prep') router.push('/plan/prep-day');
  };

  return (
    <ThemedView type="bgCanvas" style={styles.screen}>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      <ScrollView
        style={styles.screen}
        contentContainerStyle={[styles.content, { paddingTop: top + 37 }]}>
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
        <WeekBoard filled={Math.round(stages[stage].share * boardMeals)} duration={duration} />
        <View style={styles.progress}>
          <Crossfade
            type="displayXXL"
            themeColor="textHeading"
            texts={counts.map((count) => `${count} of ${total - kept}`)}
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
          <TextButton label="Cancel" onPress={() => goBack('/onboarding/review')} />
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
            key={index}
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

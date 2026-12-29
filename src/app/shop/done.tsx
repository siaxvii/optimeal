import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { TitledScreen } from '@/components/titled-screen';
import { Icon } from '@/components/ui/icon';
import { MealRow } from '@/components/ui/meal-row';
import { PrimaryButton } from '@/components/ui/primary-button';
import { ShoppingRow } from '@/components/ui/shopping-row';
import { TextButton } from '@/components/ui/text-button';
import { useShoppingList } from '@/hooks/use-shopping-list';
import { useTheme } from '@/hooks/use-theme';
import { useWeek } from '@/hooks/use-week';
import { openShopping, openWeek } from '@/lib/navigation';
import { getTimeText } from '@/lib/recipe';
import { toggleInBasket } from '@/lib/shopping';
import { getPlanned, plural } from '@/lib/week';

const photoCount = 5;

/** A check that pops in, with a ring that grows and fades behind it. */
function BigCheck() {
  const theme = useTheme();
  const check = useSharedValue(0);
  const ring = useSharedValue(0);

  useEffect(() => {
    check.set(withSpring(1, { damping: 11, stiffness: 150 }));
    ring.set(withDelay(180, withTiming(1, { duration: 900, easing: Easing.out(Easing.cubic) })));
  }, [check, ring]);

  const checkStyle = useAnimatedStyle(() => ({ transform: [{ scale: check.get() }] }));
  const ringStyle = useAnimatedStyle(() => ({
    opacity: 1 - ring.get(),
    transform: [{ scale: 1 + ring.get() }],
  }));

  return (
    <View style={styles.badge}>
      <Animated.View
        style={[styles.circle, styles.ring, { backgroundColor: theme.brandMint }, ringStyle]}
      />
      <Animated.View style={[styles.circle, { backgroundColor: theme.brandPrimary }, checkStyle]}>
        <Icon name="check" size={52} color="textOnDark" />
      </Animated.View>
    </View>
  );
}

/** The next planned meal, counting from today. */
function useNextMeal() {
  const { plan, days, todayIndex } = useWeek();
  for (let index = todayIndex; index < plan.length; index += 1) {
    const meals = getPlanned(plan[index]);
    // Shopping is mostly for dinner. The other meals of today may be over.
    const next = index === todayIndex ? meals.find(({ type }) => type === 'Dinner') : meals[0];
    const day = index === todayIndex ? 'Today' : days[index].weekday;
    if (next) return { ...next, day };
  }
  return undefined;
}

export default function ShoppingDoneScreen() {
  const { way } = useLocalSearchParams<{ way?: 'order' }>();
  const theme = useTheme();
  const { key, basket, trip } = useShoppingList();
  const next = useNextMeal();

  const items = trip.sections.flatMap((section) => section.items);
  const bought = items.filter(({ id }) => basket.includes(id));
  const isOrder = way === 'order';

  if (trip.left.length > 0) {
    const first = trip.sections.findIndex(({ items: aisle }) => aisle.includes(trip.left[0]));
    return (
      <TitledScreen
        back="/shopping"
        title="Almost there"
        subtitle={`${plural(trip.left.length, 'item')} still to get. Tick off anything you already picked up.`}
        footer={
          <>
            <PrimaryButton
              label="Keep shopping"
              onPress={() => router.dismissTo(`/shop/aisle/${first + 1}`)}
            />
            <TextButton label="Done for now" onPress={openShopping} />
          </>
        }>
        {trip.left.map((item) => (
          <ShoppingRow
            key={item.id}
            name={item.name}
            amount={item.amount}
            photo={item.photo}
            onPress={() => toggleInBasket(key, item.id)}
          />
        ))}
      </TitledScreen>
    );
  }

  const photos = bought.filter(({ photo }) => photo).slice(0, photoCount);

  return (
    <Screen
      contentStyle={styles.content}
      footer={
        <>
          <PrimaryButton label="See my week" onPress={openWeek} />
          <TextButton label="Back to the list" onPress={openShopping} />
        </>
      }>
      <BigCheck />
      <Animated.View entering={FadeInDown.delay(220).duration(400)} style={styles.text}>
        <ThemedText
          type="displayXL"
          themeColor="textHeading"
          accessibilityRole="header"
          style={styles.centered}>
          {isOrder ? 'Order placed' : 'Shopping’s done'}
        </ThemedText>
        <ThemedText type="bodyL" themeColor="textMuted" style={styles.centered}>
          {isOrder
            ? `We checked off ${plural(bought.length, 'item')}. Uncheck anything the store didn’t have.`
            : `You got all ${plural(bought.length, 'item')}. Time to put your feet up.`}
        </ThemedText>
      </Animated.View>
      <View style={styles.photos}>
        {photos.map(({ id, photo }, index) => (
          <Animated.View key={id} entering={ZoomIn.delay(420 + index * 80).duration(300)}>
            <Image
              source={photo}
              style={[
                styles.photo,
                index > 0 && styles.overlap,
                { backgroundColor: theme.bgMint, borderColor: theme.bgCanvas },
              ]}
            />
          </Animated.View>
        ))}
        {bought.length > photos.length && (
          <Animated.View entering={ZoomIn.delay(420 + photos.length * 80).duration(300)}>
            <ThemedText type="labelL" themeColor="textAccent" style={styles.more}>
              +{bought.length - photos.length}
            </ThemedText>
          </Animated.View>
        )}
      </View>
      {next && (
        <Animated.View
          entering={FadeInDown.delay(900).duration(400)}
          style={[styles.next, { backgroundColor: theme.bgSurface, borderColor: theme.lineSubtle }]}>
          <ThemedText type="titleM" themeColor="textHeading" accessibilityRole="header">
            Up next
          </ThemedText>
          <MealRow
            slot={`${next.day}, ${next.type.toLowerCase()}`}
            name={next.recipe.name}
            meta={getTimeText(next.recipe)}
            photo={next.recipe.photo}
            onPress={() => router.push(`/recipe/${next.recipe.id}?from=week`)}
          />
        </Animated.View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'center',
    gap: 24,
    paddingTop: 56,
  },
  badge: {
    width: 112,
    height: 112,
  },
  circle: {
    width: 112,
    height: 112,
    borderRadius: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
  },
  text: {
    gap: 8,
  },
  centered: {
    textAlign: 'center',
  },
  photos: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  photo: {
    width: 56,
    height: 56,
    borderWidth: 3,
    borderRadius: 28,
  },
  overlap: {
    marginLeft: -12,
  },
  more: {
    marginLeft: 8,
  },
  next: {
    alignSelf: 'stretch',
    gap: 12,
    padding: 16,
    borderWidth: 1,
    borderRadius: 16,
  },
});

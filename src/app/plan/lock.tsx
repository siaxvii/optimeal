import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { TitledScreen } from '@/components/titled-screen';
import { LockBadge } from '@/components/ui/lock-badge';
import { OptionRow } from '@/components/ui/option-row';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { useOnboarding } from '@/hooks/use-onboarding';
import { useTheme } from '@/hooks/use-theme';
import { useWeek } from '@/hooks/use-week';
import { toggleLock, unlockAll } from '@/lib/planner';
import { getMealKey, getMealKeys, getPlanned, mealSlots, plural } from '@/lib/week';

export default function LockMealsScreen() {
  const theme = useTheme();
  const { answers } = useOnboarding();
  const { key: week, plan, locked, days, todayIndex } = useWeek();
  const [selected, setSelected] = useState(todayIndex);

  const toPlan = getMealKeys(answers.mealTypes).filter((key) => !locked.includes(key)).length;
  // The picked day, so its meals can be locked, and everything that is locked already.
  const rows = plan.flatMap((day, index) =>
    getPlanned(day)
      .map(({ type, recipe }) => ({ key: getMealKey(index, type), index, type, recipe }))
      .filter(({ key }) => index === selected || locked.includes(key))
  );

  return (
    <TitledScreen
      gap={10}
      title="Keep what you love"
      subtitle="Lock your favorites and we’ll plan around them."
      subtitleType="bodyM"
      footer={
        <>
          <PrimaryButton
            label={toPlan === 0 ? 'Every meal is locked' : `Make ${plural(toPlan, 'new meal')}`}
            disabled={toPlan === 0}
            onPress={() => router.push('/onboarding/generating')}
          />
          <TextButton
            label="Unlock all"
            disabled={locked.length === 0}
            onPress={() => unlockAll(week)}
          />
        </>
      }>
      <View
        accessibilityRole="tablist"
        style={[styles.board, { backgroundColor: theme.bgSurface, borderColor: theme.lineSubtle }]}>
        {days.map(({ weekday, dayOfMonth, label }, index) => {
          const isSelected = index === selected;
          return (
            <Pressable
              key={weekday}
              accessibilityRole="tab"
              aria-selected={isSelected}
              accessibilityLabel={label}
              onPress={() => setSelected(index)}
              style={[styles.day, isSelected && { backgroundColor: theme.brandPine }]}>
              <ThemedText type="caption" themeColor={isSelected ? 'brandBright' : 'textMuted'}>
                {weekday.slice(0, 3)}
              </ThemedText>
              <ThemedText type="labelL" themeColor={isSelected ? 'textOnDark' : 'textInk'}>
                {dayOfMonth}
              </ThemedText>
              {mealSlots.map((slot) => (
                <View key={slot}>
                  <Image
                    source={plan[index][slot]?.photo}
                    style={[styles.photo, { backgroundColor: theme.bgMint }]}
                  />
                  {locked.includes(getMealKey(index, slot)) && <LockBadge size={18} />}
                </View>
              ))}
            </Pressable>
          );
        })}
      </View>
      <ThemedText type="titleM" themeColor="textHeading" accessibilityRole="header">
        {plural(locked.length, 'meal')} locked
      </ThemedText>
      {rows.map(({ key, index, type, recipe }) => (
        <OptionRow
          key={key}
          title={`${days[index].weekday.slice(0, 3)} ${type.toLowerCase()}`}
          detail={`${recipe.name}${locked.includes(key) ? ', locked' : ''}`}
          selected={locked.includes(key)}
          onPress={() => toggleLock(week, key)}
        />
      ))}
    </TitledScreen>
  );
}

const styles = StyleSheet.create({
  board: {
    flexDirection: 'row',
    gap: 4,
    paddingVertical: 10,
    paddingHorizontal: 7,
    borderWidth: 1,
    borderRadius: 22,
  },
  day: {
    flex: 1,
    alignItems: 'center',
    gap: 5,
    paddingVertical: 8,
    borderRadius: 16,
  },
  photo: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
});

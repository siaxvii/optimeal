import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import { formatDate, getMonth } from '@/lib/week';

type CalendarProps = {
  /** Dates such as "2026-12-24". */
  start?: string;
  /** The last day of a range. The same as the start for a single day. */
  end?: string;
  /** The first and last day that can be picked. */
  min: string;
  max?: string;
  onPick: (date: string) => void;
};

const weekdays = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
/** How many months ahead someone can look when there is no last day. */
const maxMonths = 23;

const toMonths = (date: string) => Number(date.slice(0, 4)) * 12 + Number(date.slice(5, 7)) - 1;

/** One month at a time. It opens at the picked day, or at the day closest to today. */
export function Calendar({ start, end, min, max, onPick }: CalendarProps) {
  const theme = useTheme();
  const first = toMonths(min);
  const last = max ? toMonths(max) : first + maxMonths;
  const [shown, setShown] = useState(() =>
    Math.min(Math.max(start ? toMonths(start) : max ? last : first, first), last)
  );
  const { title, cells } = getMonth(Math.floor(shown / 12), shown % 12);

  const renderArrow = (text: string, name: string, step: number, isVisible: boolean) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={name}
      disabled={!isVisible}
      onPress={() => setShown(shown + step)}
      style={[styles.arrow, !isVisible && styles.hidden]}>
      <ThemedText type="titleM" themeColor="textAccent">
        {text}
      </ThemedText>
    </Pressable>
  );

  return (
    <View style={styles.calendar}>
      <View style={styles.month}>
        {renderArrow('‹', 'Earlier month', -1, shown > first)}
        <ThemedText type="labelL" themeColor="textInk" accessibilityLiveRegion="polite">
          {title}
        </ThemedText>
        {renderArrow('›', 'Later month', 1, shown < last)}
      </View>
      <View style={styles.grid}>
        {weekdays.map((day, index) => (
          <ThemedText key={index} type="caption" themeColor="textMuted" style={styles.weekday}>
            {day}
          </ThemedText>
        ))}
        {cells.map((date, index) => {
          if (!date) return <View key={index} style={styles.cell} />;
          const isEdge = date === start || date === end;
          const isInside =
            start !== undefined && end !== undefined && date > start && date < end;
          const isOutside = date < min || (max !== undefined && date > max);
          return (
            <Pressable
              key={index}
              accessibilityRole="button"
              accessibilityLabel={formatDate(date)}
              aria-selected={isEdge || isInside}
              disabled={isOutside}
              onPress={() => onPick(date)}
              style={[styles.cell, isOutside && styles.outside]}>
              <View
                style={[
                  styles.day,
                  isInside && { backgroundColor: theme.bgMint },
                  isEdge && { backgroundColor: theme.brandPine },
                ]}>
                <ThemedText type="labelM" themeColor={isEdge ? 'textOnDark' : 'textInk'}>
                  {Number(date.slice(8))}
                </ThemedText>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  calendar: {
    gap: 12,
  },
  month: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  arrow: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hidden: {
    opacity: 0,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  weekday: {
    width: `${100 / 7}%`,
    textAlign: 'center',
  },
  cell: {
    width: `${100 / 7}%`,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  day: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outside: {
    opacity: 0.35,
  },
});

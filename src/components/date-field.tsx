import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Sheet } from '@/components/sheet';
import { ThemedText } from '@/components/themed-text';
import { PrimaryButton } from '@/components/ui/primary-button';
import { useTheme } from '@/hooks/use-theme';
import { formatDate, getMonth } from '@/lib/week';

type DateFieldProps = {
  label: string;
  help?: string;
  /** Dates such as "2026-12-24". */
  start?: string;
  /** The last day. Pass null to pick a single day. */
  end?: string | null;
  /** The first day that can be picked. */
  min: string;
  onChange: (start: string, end: string) => void;
};

const weekdays = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export const formatDates = (start: string, end: string) =>
  start === end ? formatDate(start) : `${formatDate(start)} to ${formatDate(end)}`;

/** Looks like a text field, and opens a calendar. */
export function DateField({ label, help, start, end, min, onChange }: DateFieldProps) {
  const theme = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const value = start ? formatDates(start, end ?? start) : 'Pick a date';

  return (
    <View style={styles.field}>
      <ThemedText type="labelM" themeColor="textInk">
        {label}
      </ThemedText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}, ${value}`}
        onPress={() => setIsOpen(true)}
        style={({ pressed }) => [
          styles.box,
          { backgroundColor: theme.bgSurface, borderColor: theme.lineStrong },
          pressed && styles.pressed,
        ]}>
        <ThemedText type="bodyL" themeColor={start ? 'textInk' : 'textMuted'}>
          {value}
        </ThemedText>
      </Pressable>
      {help ? (
        <ThemedText type="caption" themeColor="textMuted">
          {help}
        </ThemedText>
      ) : null}
      {isOpen && (
        <CalendarSheet
          label={label}
          start={start}
          end={end}
          min={min}
          onChange={onChange}
          onClose={() => setIsOpen(false)}
        />
      )}
    </View>
  );
}

type CalendarSheetProps = Omit<DateFieldProps, 'help'> & { onClose: () => void };

function CalendarSheet({ label, start, end, min, onChange, onClose }: CalendarSheetProps) {
  const theme = useTheme();
  const isRange = end !== null;
  const [picked, setPicked] = useState({ start, end: end ?? start });
  const [offset, setOffset] = useState(0);

  const [year, month] = (start && start > min ? start : min).split('-').map(Number);
  const { title, cells } = getMonth(year, month - 1 + offset);
  const hasEarlier = cells.some((date) => date !== undefined && date < min) === false;

  const handlePick = (date: string) => {
    // The first tap starts a new range, and the second one ends it.
    const isEnding = isRange && picked.start && picked.start === picked.end && date > picked.start;
    setPicked(isEnding ? { start: picked.start, end: date } : { start: date, end: date });
  };

  const renderArrow = (text: string, name: string, step: number, isVisible: boolean) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={name}
      disabled={!isVisible}
      onPress={() => setOffset(offset + step)}
      style={[styles.arrow, !isVisible && styles.hidden]}>
      <ThemedText type="titleM" themeColor="textAccent">
        {text}
      </ThemedText>
    </Pressable>
  );

  return (
    <Sheet
      visible
      title={label}
      onClose={onClose}
      footer={
        <PrimaryButton
          label={
            picked.start && picked.end
              ? `Use ${formatDates(picked.start, picked.end)}`
              : 'Pick a date'
          }
          disabled={!picked.start}
          onPress={() => {
            if (picked.start && picked.end) onChange(picked.start, picked.end);
            onClose();
          }}
        />
      }>
      {isRange && (
        <ThemedText type="bodyM" themeColor="textMuted">
          Tap the first day, then the last.
        </ThemedText>
      )}
      <View style={styles.month}>
        {renderArrow('‹', 'Earlier month', -1, hasEarlier)}
        <ThemedText type="labelL" themeColor="textInk" accessibilityLiveRegion="polite">
          {title}
        </ThemedText>
        {renderArrow('›', 'Later month', 1, offset < 11)}
      </View>
      <View style={styles.grid}>
        {weekdays.map((day, index) => (
          <ThemedText key={index} type="caption" themeColor="textMuted" style={styles.weekday}>
            {day}
          </ThemedText>
        ))}
        {cells.map((date, index) => {
          if (!date) return <View key={index} style={styles.cell} />;
          const isEdge = date === picked.start || date === picked.end;
          const isInside =
            picked.start !== undefined &&
            picked.end !== undefined &&
            date > picked.start &&
            date < picked.end;
          const isPast = date < min;
          return (
            <Pressable
              key={index}
              accessibilityRole="button"
              accessibilityLabel={formatDate(date)}
              aria-selected={isEdge || isInside}
              disabled={isPast}
              onPress={() => handlePick(date)}
              style={[styles.cell, isPast && styles.past]}>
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
    </Sheet>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: 6,
  },
  box: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderRadius: 8,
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
  past: {
    opacity: 0.35,
  },
  pressed: {
    opacity: 0.7,
  },
});

import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Calendar } from '@/components/calendar';
import { Sheet } from '@/components/sheet';
import { ThemedText } from '@/components/themed-text';
import { PrimaryButton } from '@/components/ui/primary-button';
import { useTheme } from '@/hooks/use-theme';
import { formatDate } from '@/lib/week';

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
  const isRange = end !== null;
  const [picked, setPicked] = useState({ start, end: end ?? start });

  const handlePick = (date: string) => {
    // The first tap starts a new range, and the second one ends it.
    const isEnding = isRange && picked.start && picked.start === picked.end && date > picked.start;
    setPicked(isEnding ? { start: picked.start, end: date } : { start: date, end: date });
  };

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
      <Calendar start={picked.start} end={picked.end} min={min} onPick={handlePick} />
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
  pressed: {
    opacity: 0.7,
  },
});

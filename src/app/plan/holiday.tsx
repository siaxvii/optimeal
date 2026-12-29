import { useState } from 'react';

import { ChipGroup } from '@/components/chip-group';
import { DateField, formatDates } from '@/components/date-field';
import { RadioRows } from '@/components/radio-rows';
import { ThemedText } from '@/components/themed-text';
import { TitledScreen } from '@/components/titled-screen';
import { Banner } from '@/components/ui/banner';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { TextField } from '@/components/ui/text-field';
import { listedAllergens } from '@/constants/allergens';
import { toggle } from '@/hooks/use-onboarding';
import { useToday } from '@/hooks/use-week';
import { goBack } from '@/lib/navigation';
import { showNotice } from '@/lib/notice';
import { planner } from '@/lib/planner';
import { addDays } from '@/lib/week';

// Figma says "festive dishes" and "reminders". The app has neither yet.
const kinds = [
  { value: 'hosting', title: 'Hosting', detail: 'Bigger servings for a full table' },
  { value: 'away', title: 'Away', detail: 'Pause planning and shopping' },
  { value: 'easy', title: 'Easy week', detail: 'Dinners only, 20 minutes or less' },
] as const;

const maxGuests = 30;

export default function HolidayScreen() {
  const today = useToday();
  const { holiday: saved } = planner.useValue();
  // A holiday that is over is only a starting point for the next one.
  const isOn = saved !== null && saved.end >= today;
  const [kind, setKind] = useState(saved?.kind ?? 'hosting');
  const [dates, setDates] = useState(
    isOn ? { start: saved.start, end: saved.end } : { start: today, end: addDays(today, 2) }
  );
  const [guests, setGuests] = useState(String(saved?.guests ?? 4));
  const [guestAllergies, setGuestAllergies] = useState(saved?.guestAllergies ?? []);

  const guestCount = Number.parseInt(guests, 10);
  const hasGuests = guestCount >= 1 && guestCount <= maxGuests;

  const handleSave = () => {
    planner.set({
      holiday: { kind, ...dates, guests: hasGuests ? guestCount : 0, guestAllergies },
    });
    goBack('/plan-preferences');
    showNotice(`Holiday mode is on for ${formatDates(dates.start, dates.end)}.`);
  };

  const handleTurnOff = () => {
    planner.set({ holiday: null });
    goBack('/plan-preferences');
    showNotice('Your usual plan is back.');
  };

  return (
    <TitledScreen
      gap={10}
      title="Holiday mode"
      subtitle="Change the plan for a while. Your usual settings come back after."
      subtitleType="bodyM"
      footer={
        <>
          <PrimaryButton
            label={isOn ? 'Save changes' : 'Turn on holiday mode'}
            disabled={kind === 'hosting' && !hasGuests}
            onPress={handleSave}
          />
          {isOn && <TextButton label="Turn off holiday mode" onPress={handleTurnOff} />}
        </>
      }>
      <RadioRows gap={10} options={kinds} value={kind} onChange={setKind} />
      <DateField
        label="Dates"
        start={dates.start}
        end={dates.end}
        min={today}
        onChange={(start, end) => setDates({ start, end })}
      />
      {kind === 'hosting' && (
        <>
          <TextField
            label="Guests"
            help="Add their allergies before we plan"
            error={hasGuests ? undefined : `Enter 1 to ${maxGuests} guests`}
            keyboardType="number-pad"
            maxLength={2}
            value={guests}
            onChangeText={(text) => setGuests(text.replace(/\D/g, ''))}
            trailing={
              <ThemedText type="bodyL" themeColor="textMuted">
                {guestCount === 1 ? 'extra person' : 'extra people'}
              </ThemedText>
            }
          />
          <Banner
            title="Guests with allergies"
            body="We apply them to every dish on those days."
          />
          <ChipGroup
            title="Your guests can’t eat"
            titleType="labelL"
            options={listedAllergens}
            selected={guestAllergies}
            onPress={(item) => setGuestAllergies(toggle(guestAllergies, item))}
          />
        </>
      )}
    </TitledScreen>
  );
}

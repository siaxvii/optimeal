import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { TitledScreen } from '@/components/titled-screen';
import { Banner } from '@/components/ui/banner';
import { ListRow } from '@/components/ui/list-row';
import { OptionRow } from '@/components/ui/option-row';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { toggle } from '@/hooks/use-onboarding';
import { useWeek } from '@/hooks/use-week';
import { openWeek } from '@/lib/navigation';
import { showNotice } from '@/lib/notice';
import { planner } from '@/lib/planner';
import { getPrepDay, prepWeekdays, toLabelPage } from '@/lib/prep';
import { printPage } from '@/lib/print-page';
import { plural } from '@/lib/week';
import { formatMinutes } from '@/lib/recipe-text';

export default function PrepDayScreen() {
  const params = useLocalSearchParams<{ day?: string }>();
  const { plan, today } = useWeek();
  const { prep } = planner.useValue();
  const [isCooking, setIsCooking] = useState(false);
  const [done, setDone] = useState<string[]>([]);

  const prepDays = prep?.days ?? [];
  const picked = prepWeekdays.find((day) => day === params.day);
  const day = picked ?? prepDays[0] ?? 'Sunday';
  const { steps, minutes, mealCount, labels } = getPrepDay(plan, day, prepDays, today);
  const isDone = steps.every((step) => done.includes(step.title));

  if (steps.length === 0) {
    return (
      <TitledScreen
        gap={10}
        title={`${day} prep`}
        subtitle="Nothing to cook ahead for these days. Plan your week first, or pick another day."
        subtitleType="bodyM"
        footer={
          <>
            <PrimaryButton label="Change meal prep" onPress={() => router.replace('/plan/prep')} />
            <TextButton label="Go to my week" onPress={openWeek} />
          </>
        }>
        {null}
      </TitledScreen>
    );
  }

  const handleFinish = () => {
    openWeek();
    showNotice(`${plural(mealCount, 'meal')} prepped. Nice work.`);
  };

  return (
    <TitledScreen
      gap={10}
      title={`${day} prep`}
      subtitle={`About ${formatMinutes(minutes)}. Makes ${plural(mealCount, 'meal')}.`}
      subtitleType="bodyM"
      footer={
        <>
          {isCooking ? (
            <PrimaryButton label="Finish prep" disabled={!isDone} onPress={handleFinish} />
          ) : (
            <PrimaryButton label="Start prepping" onPress={() => setIsCooking(true)} />
          )}
          <TextButton
            label="Print container labels"
            onPress={() => void printPage(toLabelPage(labels))}
          />
        </>
      }>
      {steps.map(({ title, detail, minutes: time }) =>
        isCooking ? (
          <OptionRow
            key={title}
            title={title}
            detail={`${detail}, ${formatMinutes(time)}`}
            selected={done.includes(title)}
            onPress={() => setDone(toggle(done, title))}
          />
        ) : (
          <ListRow key={title} title={title} detail={detail} action={formatMinutes(time)} />
        )
      )}
      <Banner
        title="Store it safely"
        body="Eat fridge meals within 3 to 4 days. Freeze the rest."
      />
    </TitledScreen>
  );
}

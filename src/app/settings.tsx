import { router } from 'expo-router';

import { RadioRows } from '@/components/radio-rows';
import { SignOutButton } from '@/components/sign-out-button';
import { ListRow } from '@/components/ui/list-row';
import { ThemedText } from '@/components/themed-text';
import { TitledScreen } from '@/components/titled-screen';
import { useHousehold } from '@/hooks/use-household';
import { appearance, setColorMode } from '@/lib/appearance';
import { joinPeople } from '@/lib/everyone';

const modes = [
  { value: 'light', title: 'Light' },
  { value: 'dark', title: 'Dark' },
  { value: 'system', title: 'Match my phone', detail: 'Changes when your phone does' },
] as const;

export default function SettingsScreen() {
  const { mode } = appearance.useValue();
  const { people } = useHousehold();

  return (
    <TitledScreen title="Settings" back="/week">
      <ThemedText type="titleM" themeColor="textHeading" accessibilityRole="header">
        Appearance
      </ThemedText>
      <RadioRows options={modes} value={mode} onChange={setColorMode} />
      <ThemedText type="titleM" themeColor="textHeading" accessibilityRole="header">
        Household
      </ThemedText>
      <ListRow
        title="Your household"
        detail={
          people.length > 0
            ? `You and ${joinPeople(people.map(({ name }) => name))}`
            : 'Plan and cook with others'
        }
        action={people.length > 0 ? 'Edit' : 'Set up'}
        onPress={() => router.push('/household')}
      />
      <SignOutButton />
    </TitledScreen>
  );
}

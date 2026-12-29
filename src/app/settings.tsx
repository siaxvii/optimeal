import { RadioRows } from '@/components/radio-rows';
import { SignOutButton } from '@/components/sign-out-button';
import { ThemedText } from '@/components/themed-text';
import { TitledScreen } from '@/components/titled-screen';
import { appearance, setColorMode } from '@/lib/appearance';

const modes = [
  { value: 'light', title: 'Light' },
  { value: 'dark', title: 'Dark' },
  { value: 'system', title: 'Match my phone', detail: 'Changes when your phone does' },
] as const;

export default function SettingsScreen() {
  const { mode } = appearance.useValue();

  return (
    <TitledScreen title="Settings" back="/week">
      <ThemedText type="titleM" themeColor="textHeading" accessibilityRole="header">
        Appearance
      </ThemedText>
      <RadioRows options={modes} value={mode} onChange={setColorMode} />
      <SignOutButton />
    </TitledScreen>
  );
}

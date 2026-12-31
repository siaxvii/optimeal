import * as Clipboard from 'expo-clipboard';
import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { useState } from 'react';

import { RadioRows } from '@/components/radio-rows';
import { TitledScreen } from '@/components/titled-screen';
import { Banner } from '@/components/ui/banner';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { TextField } from '@/components/ui/text-field';
import { useHousehold } from '@/hooks/use-household';
import { useIsSignedIn } from '@/hooks/use-is-signed-in';
import { checkEmail } from '@/lib/auth';
import { createInvite, formatCode, type InviteRole } from '@/lib/household-sync';
import { showNotice } from '@/lib/notice';

const roles = [
  { value: 'edit', title: 'Can edit', detail: 'Swap, lock and check off items' },
  { value: 'view', title: 'Can view', detail: 'See the plan and recipes only' },
] as const;

const getLink = (code: string) =>
  Linking.createURL('/household/join', { queryParams: { code } });

export default function InviteScreen() {
  const isSignedIn = useIsSignedIn();
  const { myName } = useHousehold();
  // Only asked the first time, because the app has no name for you yet.
  const [asksName] = useState(myName === '');
  const [name, setName] = useState(myName);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<InviteRole>('edit');
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [isBusy, setIsBusy] = useState(false);
  /** A code works for one person, so another email or role gets another code. */
  const [made, setMade] = useState<{ code: string; for: string }>();

  const getCode = async () => {
    const key = `${role} ${email.trim()}`;
    if (made?.for === key) return made.code;
    setIsBusy(true);
    const { data, error } = await createInvite(role, name.trim());
    setIsBusy(false);
    if (data) setMade({ code: data, for: key });
    else showNotice(error ?? 'Something went wrong. Try again.');
    return data;
  };

  const checkName = () => (name.trim() ? undefined : 'Add your name, so they know who it’s from');

  // The app can't send email itself, so this opens the invite in the mail app.
  const handleSend = async () => {
    const found = { name: checkName(), email: checkEmail(email) };
    setErrors(found);
    if (found.name || found.email || isBusy) return;
    const code = await getCode();
    if (!code) return;
    const subject = `${name.trim()} invited you to plan meals together`;
    const body = [
      `${name.trim()} wants to share a meal plan with you in OptiMeal.`,
      `In the app, open Household, tap Join and enter this code: ${formatCode(code)}`,
      `Or open this link on your phone: ${getLink(code)}`,
      'It works for one person, for 7 days.',
    ].join('\n\n');
    const url = `mailto:${encodeURIComponent(email.trim())}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    try {
      await Linking.openURL(url);
      showNotice('Your invite is ready in your mail app. Tap send there.');
    } catch {
      await Clipboard.setStringAsync(body).catch(() => false);
      showNotice('We couldn’t open your mail app, so we copied the invite.');
    }
  };

  const handleCopy = async () => {
    const found = { name: checkName() };
    setErrors(found);
    if (found.name || isBusy) return;
    const code = await getCode();
    if (!code) return;
    const isCopied = await Clipboard.setStringAsync(getLink(code)).catch(() => false);
    showNotice(
      isCopied
        ? `Link copied. The code is ${formatCode(code)}.`
        : `Share this code: ${formatCode(code)}`
    );
  };

  return (
    <TitledScreen
      back="/household"
      gap={10}
      title="Invite to your plan"
      subtitle="They’ll see the week and the shopping list."
      subtitleType="bodyM"
      footer={
        isSignedIn === false ? (
          <>
            <PrimaryButton
              label="Sign in to invite"
              onPress={() => router.push('/onboarding/sign-in?next=invite')}
            />
            <TextButton
              label="Create an account"
              onPress={() => router.push('/onboarding/sign-up?next=invite')}
            />
          </>
        ) : (
          <>
            <PrimaryButton
              label={isBusy ? 'Making your invite…' : 'Send invite'}
              disabled={isBusy}
              onPress={() => void handleSend()}
            />
            <TextButton
              label="Copy invite link"
              disabled={isBusy}
              onPress={() => void handleCopy()}
            />
          </>
        )
      }>
      {asksName && (
        <TextField
          label="Your name"
          placeholder="How they know you"
          error={errors.name}
          autoCapitalize="words"
          autoComplete="given-name"
          textContentType="givenName"
          maxLength={40}
          value={name}
          onChangeText={(text) => {
            setName(text);
            setErrors({ ...errors, name: undefined });
          }}
        />
      )}
      <TextField
        label="Email"
        placeholder="maya@example.com"
        error={errors.email}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="off"
        autoCorrect={false}
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          setErrors({ ...errors, email: undefined });
        }}
      />
      <RadioRows gap={10} options={roles} value={role} onChange={setRole} />
      <Banner
        title="What they can see"
        body="Names and food needs of the household. Not your calorie goals."
      />
    </TitledScreen>
  );
}

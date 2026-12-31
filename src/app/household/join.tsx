import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { RadioRows } from '@/components/radio-rows';
import { ThemedText } from '@/components/themed-text';
import { TitledScreen } from '@/components/titled-screen';
import { Banner } from '@/components/ui/banner';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { TextField } from '@/components/ui/text-field';
import { useHousehold } from '@/hooks/use-household';
import { useIsSignedIn } from '@/hooks/use-is-signed-in';
import {
  cleanCode,
  formatCode,
  joinHousehold,
  lookUpInvite,
  type Invite,
} from '@/lib/household-sync';
import { showNotice } from '@/lib/notice';

const codeLength = 12;
const someoneNew = 'new';

/** Opens from an invite link, or with a code that is typed in. */
export default function JoinScreen() {
  const { code: linkCode = '' } = useLocalSearchParams<{ code?: string }>();
  const isSignedIn = useIsSignedIn();
  const { myName } = useHousehold();
  const [code, setCode] = useState(formatCode(cleanCode(linkCode)));
  const [invite, setInvite] = useState<Invite>();
  const [personId, setPersonId] = useState<string>();
  const [name, setName] = useState(myName);
  const [error, setError] = useState<string>();
  const [isBusy, setIsBusy] = useState(false);

  const handleLookUp = async () => {
    if (cleanCode(code).length !== codeLength) {
      setError(`Enter the ${codeLength} letters and numbers from your invite`);
      return;
    }
    setIsBusy(true);
    const result = await lookUpInvite(code);
    setIsBusy(false);
    if (result.data) setInvite(result.data);
    else setError(result.error ?? 'This code doesn’t work anymore. Ask for a new one.');
  };

  const handleJoin = async () => {
    if (!name.trim()) {
      setError('Add your name, so they know it’s you');
      return;
    }
    setIsBusy(true);
    const isListed = personId !== undefined && personId !== someoneNew;
    const failed = await joinHousehold(code, name.trim(), isListed ? personId : undefined);
    setIsBusy(false);
    if (failed) {
      showNotice(failed);
      return;
    }
    if (router.canDismiss()) router.dismissAll();
    router.replace('/our-week');
    showNotice('You’re on the plan.');
  };

  if (!invite) {
    return (
      <TitledScreen
        back="/household"
        gap={10}
        title="Join a plan"
        subtitle="Someone who shares their plan can send you a code."
        subtitleType="bodyM"
        footer={
          isSignedIn === false ? (
            <>
              <PrimaryButton
                label="Sign in to join"
                onPress={() =>
                  router.push({
                    pathname: '/onboarding/sign-in',
                    params: { next: 'join', code: cleanCode(code) },
                  })
                }
              />
              <TextButton
                label="Create an account"
                onPress={() =>
                  router.push({
                    pathname: '/onboarding/sign-up',
                    params: { next: 'join', code: cleanCode(code) },
                  })
                }
              />
            </>
          ) : (
            <PrimaryButton
              label={isBusy ? 'Looking it up…' : 'Continue'}
              disabled={isBusy}
              onPress={() => void handleLookUp()}
            />
          )
        }>
        <TextField
          label="Invite code"
          placeholder="1A2B-3C4D-5E6F"
          error={error}
          autoCapitalize="characters"
          autoComplete="off"
          autoCorrect={false}
          value={code}
          onChangeText={(text) => {
            setCode(text);
            setError(undefined);
          }}
        />
      </TitledScreen>
    );
  }

  const owner = invite.owner || 'Someone';
  return (
    <TitledScreen
      back="/household"
      gap={10}
      title={`Join ${owner}’s plan`}
      subtitle={
        invite.role === 'edit'
          ? 'You can swap, lock and check off items.'
          : 'You can see the plan and the recipes.'
      }
      subtitleType="bodyM"
      footer={
        <PrimaryButton
          label={isBusy ? 'Joining…' : 'Join plan'}
          disabled={isBusy || (invite.people.length > 0 && personId === undefined)}
          onPress={() => void handleJoin()}
        />
      }>
      {invite.people.length > 0 && (
        <>
          <ThemedText type="titleM" themeColor="textHeading" accessibilityRole="header">
            Is one of these you?
          </ThemedText>
          <RadioRows
            gap={10}
            options={[
              ...invite.people.map((person) => ({
                value: person.id,
                title: person.name,
                detail: 'Keeps the food needs they added for you',
              })),
              { value: someoneNew, title: 'I’m someone else', detail: 'Uses your own food needs' },
            ]}
            value={personId}
            onChange={(id) => {
              setPersonId(id);
              const person = invite.people.find((other) => other.id === id);
              if (person && !name) setName(person.name);
            }}
          />
        </>
      )}
      <TextField
        label="Your name"
        error={error}
        autoCapitalize="words"
        autoComplete="given-name"
        maxLength={40}
        value={name}
        onChangeText={(text) => {
          setName(text);
          setError(undefined);
        }}
      />
      <Banner
        title="What they can see"
        body="Your name and food needs. Not your calorie goals."
      />
      <Banner
        title="Their plan replaces yours"
        body="This week’s shared meals and shopping list become the same for everyone."
      />
    </TitledScreen>
  );
}

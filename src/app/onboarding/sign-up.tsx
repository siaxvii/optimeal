import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { EmailPasswordFields } from '@/components/email-password-fields';
import { OnboardingScreen } from '@/components/onboarding-screen';
import { Banner } from '@/components/ui/banner';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { checkEmail, minPasswordLength, signUp, type FieldErrors } from '@/lib/auth';
import { getReturnPath } from '@/lib/navigation';

export default function SignUpScreen() {
  const { next, code } = useLocalSearchParams<{ next?: string; code?: string }>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSending, setIsSending] = useState(false);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);

  const goNext = () => {
    if (next) router.replace(getReturnPath(next, code));
    else router.push('/onboarding/household');
  };
  const goToSignIn = () =>
    router.replace({ pathname: '/onboarding/sign-in', params: { next, code } });

  const handleCreate = async () => {
    if (isSending) return;
    const found = {
      email: checkEmail(email),
      password:
        password.length < minPasswordLength
          ? `Use at least ${minPasswordLength} characters`
          : undefined,
    };
    setErrors(found);
    if (found.email || found.password) return;

    setIsSending(true);
    const result = await signUp(email, password);
    setIsSending(false);
    if (result.errors) setErrors(result.errors);
    else if (result.needsConfirmation) setNeedsConfirmation(true);
    else goNext();
  };

  if (needsConfirmation) {
    return (
      <OnboardingScreen
        showBack
        title="Check your email"
        description={`We sent a link to ${email.trim()}. Tap it to confirm your account.`}
        footer={<PrimaryButton label="Continue" onPress={goNext} />}>
        <Banner
          title="No need to wait"
          body="You can set up your plan now. Just tap the link before you sign in."
        />
      </OnboardingScreen>
    );
  }

  return (
    <OnboardingScreen
      showBack
      title="Create your account"
      description="Your week and recipes stay saved, on any device."
      footer={
        <>
          <PrimaryButton
            label={isSending ? 'Creating account…' : 'Create account'}
            disabled={isSending}
            onPress={handleCreate}
          />
          <TextButton
            label="I already have an account"
            disabled={isSending}
            onPress={goToSignIn}
          />
        </>
      }>
      <EmailPasswordFields
        isNewPassword
        email={email}
        password={password}
        onChangeEmail={setEmail}
        onChangePassword={setPassword}
        onSubmit={handleCreate}
        errors={errors}
        disabled={isSending}
      />
    </OnboardingScreen>
  );
}

import { router } from 'expo-router';
import { useState } from 'react';

import { EmailPasswordFields } from '@/components/email-password-fields';
import { OnboardingScreen } from '@/components/onboarding-screen';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { checkEmail, signIn, type FieldErrors } from '@/lib/auth';

export default function SignInScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSending, setIsSending] = useState(false);

  const handleSignIn = async () => {
    if (isSending) return;
    const found = {
      email: checkEmail(email),
      password: password ? undefined : 'Enter your password',
    };
    setErrors(found);
    if (found.email || found.password) return;

    setIsSending(true);
    const failed = await signIn(email, password);
    setIsSending(false);
    if (failed) {
      setErrors(failed);
      return;
    }
    // TODO: Open the week plan once it exists.
    if (router.canDismiss()) router.dismissAll();
    router.replace('/home');
  };

  return (
    <OnboardingScreen
      showBack
      title="Welcome back"
      description="Sign in to pick up where you left off."
      footer={
        <>
          <PrimaryButton
            label={isSending ? 'Signing in…' : 'Sign in'}
            disabled={isSending}
            onPress={handleSignIn}
          />
          <TextButton
            label="Create an account"
            disabled={isSending}
            onPress={() => router.replace('/onboarding/sign-up')}
          />
        </>
      }>
      <EmailPasswordFields
        email={email}
        password={password}
        onChangeEmail={setEmail}
        onChangePassword={setPassword}
        onSubmit={handleSignIn}
        errors={errors}
        disabled={isSending}
      />
    </OnboardingScreen>
  );
}

import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { EmailPasswordFields } from '@/components/email-password-fields';
import { OnboardingScreen } from '@/components/onboarding-screen';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { getReturnPath } from '@/lib/navigation';
import { checkEmail, signIn, type FieldErrors } from '@/lib/auth';

export default function SignInScreen() {
  const { next, code } = useLocalSearchParams<{ next?: string; code?: string }>();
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
    if (next) {
      router.replace(getReturnPath(next, code));
      return;
    }
    if (router.canDismiss()) router.dismissAll();
    router.replace('/week');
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
            onPress={() =>
              router.replace({ pathname: '/onboarding/sign-up', params: { next, code } })
            }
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

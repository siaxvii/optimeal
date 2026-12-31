import { router } from 'expo-router';

import { TextButton } from '@/components/ui/text-button';
import { useIsSignedIn } from '@/hooks/use-is-signed-in';
import { clearSharedHousehold, syncHousehold } from '@/lib/household-sync';
import { clearSyncedAnswers, syncAnswers } from '@/lib/onboarding-answers';
import { supabase } from '@/lib/supabase';

/** Shows only while someone is signed in. */
export function SignOutButton() {
  const isSignedIn = useIsSignedIn();
  if (!isSignedIn) return null;

  const handleSignOut = async () => {
    await syncAnswers();
    await syncHousehold();
    // Local signs out this phone only, and works without internet.
    await supabase.auth.signOut({ scope: 'local' });
    clearSyncedAnswers();
    clearSharedHousehold();
    router.replace('/');
  };

  return <TextButton label="Sign out" onPress={handleSignOut} />;
}

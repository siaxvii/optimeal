import { router } from 'expo-router';
import { useEffect, useState } from 'react';

import { TextButton } from '@/components/ui/text-button';
import { clearSyncedAnswers, syncAnswers } from '@/lib/onboarding-answers';
import { supabase } from '@/lib/supabase';

/** Shows only while someone is signed in. */
export function SignOutButton() {
  const [isSignedIn, setIsSignedIn] = useState(false);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) =>
      setIsSignedIn(session !== null)
    );
    return () => data.subscription.unsubscribe();
  }, []);

  if (!isSignedIn) return null;

  const handleSignOut = async () => {
    await syncAnswers();
    // Local signs out this phone only, and works without internet.
    await supabase.auth.signOut({ scope: 'local' });
    clearSyncedAnswers();
    router.replace('/');
  };

  return <TextButton label="Sign out" onPress={handleSignOut} />;
}

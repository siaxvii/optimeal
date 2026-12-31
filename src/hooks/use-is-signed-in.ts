import { useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';

/** Undefined until it is known. */
export function useIsSignedIn() {
  const [isSignedIn, setIsSignedIn] = useState<boolean>();

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) =>
      setIsSignedIn(session !== null)
    );
    return () => data.subscription.unsubscribe();
  }, []);

  return isSignedIn;
}

import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { cookbook } from '@/lib/cookbook';

/**
 * The recipe being added or edited. Goes to the start when a screen was opened without one, such
 * as from an old link. It is also null for a moment after saving, while the screens close.
 */
export function useEditing() {
  const { editing } = cookbook.useValue();
  const [hadDraft] = useState(() => cookbook.get().editing !== null);

  useFocusEffect(
    useCallback(() => {
      if (!hadDraft) router.replace('/add');
    }, [hadDraft])
  );

  return editing;
}

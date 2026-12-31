import { useOnboarding } from '@/hooks/use-onboarding';
import type { Eater } from '@/lib/everyone';
import { household } from '@/lib/household';

/** The people who eat along, and how the plan is shared. */
export function useHousehold() {
  const { answers } = useOnboarding();
  const home = household.useValue();
  const you: Eater = { name: 'You', diets: answers.diets, neverInclude: answers.neverInclude };
  const eaters: Eater[] = [you, ...home.people];
  return { ...home, eaters, canEdit: home.shared?.role !== 'view' };
}

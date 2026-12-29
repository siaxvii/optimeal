import { Banner } from '@/components/ui/banner';
import { useOnboarding } from '@/hooks/use-onboarding';
import { findAllergens, joinNames } from '@/lib/allergens';

type AllergenBannerProps = {
  ingredients: string[];
  /** What to do when nothing was found. */
  advice: string;
};

/** Hidden when there are no ingredients yet, or the person avoids nothing. */
export function AllergenBanner({ ingredients, advice }: AllergenBannerProps) {
  const { neverInclude } = useOnboarding().answers;
  if (neverInclude.length === 0 || ingredients.length === 0) return null;

  const matches = findAllergens(ingredients, neverInclude);
  if (matches.length === 0) {
    return <Banner title="Allergen check" body={`No ${joinNames(neverInclude, 'or')} listed. ${advice}`} />;
  }

  const names = [...new Set(matches.map((match) => match.ingredient))];
  const allergens = [...new Set(matches.map((match) => match.allergen))];
  return (
    <Banner
      title="Contains something you avoid"
      body={`Flagged for ${joinNames(allergens)}: ${names.join(', ')}. You can save this, but we’ll keep it out of your plans.`}
    />
  );
}

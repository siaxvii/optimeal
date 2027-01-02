import { router } from 'expo-router';

import { TitledScreen } from '@/components/titled-screen';
import { ThemedText } from '@/components/themed-text';
import { ListRow } from '@/components/ui/list-row';
import { OptionRow } from '@/components/ui/option-row';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { useHousehold } from '@/hooks/use-household';
import { useOnboarding } from '@/hooks/use-onboarding';
import { useFindRecipe } from '@/hooks/use-recipe';
import { useWeek } from '@/hooks/use-week';
import {
  createPoll,
  describeNews,
  getNews,
  getPoll,
  getPollKey,
  getVoteKey,
  getVotes,
  getWinner,
  type NewsItem,
} from '@/lib/activity';
import { fitsDiet } from '@/lib/diets';
import { joinPeople } from '@/lib/everyone';
import { household, isShared, type Items } from '@/lib/household';
import { showShopping } from '@/lib/navigation';
import { setMeal, toggleLock } from '@/lib/planner';
import { isWellKnown, type Recipe } from '@/lib/recipe';
import { getSafeRecipes } from '@/lib/recipe-filters';
import {
  canPlan,
  fitsMeal,
  getDayNeeds,
  getMealKey,
  isDisliked,
  parseMealKey,
  plural,
} from '@/lib/week';

const maxNews = 8;

const capitalize = (text: string) => text[0].toUpperCase() + text.slice(1);

/** Changes the votes. They are synced with the rest of the plan. */
function setExtras(changes: Items) {
  const extras = { ...household.get().extras, ...changes };
  household.set({
    extras: Object.fromEntries(Object.entries(extras).filter(([, value]) => value !== null)),
  });
}

/** What everyone in a shared household changed this week, and a vote on a meal. */
export default function OurWeekScreen() {
  const { answers } = useOnboarding();
  const { people, ownMeals, shared, extras, canEdit } = useHousehold();
  const { key: week, days, todayIndex, plan, locked, holiday } = useWeek();
  const findRecipe = useFindRecipe();

  if (!shared) {
    return (
      <TitledScreen
        aboveTabs
        gap={10}
        title="Our week"
        subtitle="Changes from everyone on the plan."
        subtitleType="bodyM"
        footer={
          <PrimaryButton
            label="Set up your household"
            onPress={() => router.push('/household')}
          />
        }>
        <ThemedText type="bodyL" themeColor="textMuted">
          You’re planning on your own for now. Invite someone, and you’ll see each other’s swaps,
          locks and groceries here.
        </ThemedText>
      </TitledScreen>
    );
  }

  const home = { people, ownMeals };
  const getName = (userId: string) =>
    userId === shared.userId
      ? 'You'
      : (people.find((person) => person.id === userId)?.name ?? 'Someone');
  const getNeeds = (key: string) => {
    const { day, type } = parseMealKey(key);
    return getDayNeeds(answers, home, holiday, days[day].key, type);
  };

  /** Such as "Shrimp pesto pasta, gluten free", with the diets that matter here. */
  const describeRecipe = (recipe: Recipe) => {
    const diets = [...new Set([...answers.diets, ...people.flatMap((person) => person.diets)])];
    const fitting = diets.filter((diet) => fitsDiet(recipe, diet));
    return [recipe.name, ...fitting.map((diet) => diet.toLowerCase())].join(', ');
  };

  const news = getNews(extras, week)
    .filter(({ kind, meal }) => kind !== 'lock' || (meal !== undefined && locked.includes(meal)))
    .slice(0, maxNews);

  const renderNews = (item: NewsItem) => {
    const { key, kind, meal, recipe: recipeId, count = 0, userId } = item;
    const recipe = recipeId === undefined ? undefined : findRecipe(recipeId);
    let detail = recipe ? describeRecipe(recipe) : 'A recipe from someone else';
    let action: string | undefined = recipe ? 'View' : undefined;
    let onPress = () => router.push(`/recipe/${recipeId}?from=week`);
    if (kind === 'lock') {
      action = canEdit ? 'Undo' : undefined;
      onPress = () => toggleLock(week, meal ?? '');
    } else if (kind === 'basket') {
      detail = 'Shopping list';
      action = 'View';
      onPress = showShopping;
    } else if (kind === 'plan') {
      detail = plural(count, 'new meal');
      action = 'View';
      onPress = () => router.navigate('/week');
    } else if (kind === 'skip') {
      detail = 'Nothing planned';
      action = 'View';
      onPress = () => router.navigate('/week');
    }
    return (
      <ListRow
        key={key}
        title={`${getName(userId)} ${describeNews(item, days)}`}
        detail={detail}
        action={action}
        onPress={action ? onPress : undefined}
      />
    );
  };

  const poll = getPoll(extras, week);
  // Allergies can change after a vote started, so the options are checked again.
  const isOpen =
    poll !== undefined &&
    parseMealKey(poll.meal).day >= todayIndex &&
    poll.options.every((id) => {
      const recipe = findRecipe(id);
      return recipe !== undefined && canPlan(recipe, getNeeds(poll.meal));
    });
  const votes = poll && isOpen ? getVotes(extras, week, poll) : [];
  const winner = getWinner(votes);
  const pollLabel = (key: string) => {
    const { day, type } = parseMealKey(key);
    return `${days[day].weekday} ${type.toLowerCase()}`;
  };

  const handleVote = (recipeId: string) => {
    if (!poll) return;
    const key = getVoteKey(shared.userId, week, poll.id);
    setExtras({ [key]: extras[key] === recipeId ? null : recipeId });
  };

  /** Ends the vote. The meal with the most votes goes in the week. */
  const handleEnd = () => {
    if (!poll) return;
    if (winner && plan[parseMealKey(poll.meal).day][parseMealKey(poll.meal).type]?.id !== winner) {
      setMeal(week, poll.meal, winner);
    }
    setExtras({ [getPollKey(week)]: null });
  };

  // The first dinner after today that can still change.
  const nextDinner = days
    .map((_, day) => getMealKey(day, 'Dinner'))
    .find((key, day) => day > todayIndex && plan[day].Dinner && !locked.includes(key));
  const dinner = nextDinner && plan[parseMealKey(nextDinner).day].Dinner;
  const planned = plan.flatMap((day) => Object.values(day).map((recipe) => recipe.id));
  const others = nextDinner
    ? getSafeRecipes(getNeeds(nextDinner)).filter(
        (recipe) =>
          isWellKnown(recipe) &&
          fitsMeal(recipe, 'Dinner') &&
          !planned.includes(recipe.id) &&
          !isDisliked(recipe, answers.avoid)
      )
    : [];
  const canStart =
    canEdit && !isOpen && dinner && others.length > 0 && isShared(home, 'Dinner');

  const handleStart = () => {
    if (!nextDinner || !dinner) return;
    const ids = others.map(({ id }) => id);
    setExtras({ [getPollKey(week)]: createPoll(nextDinner, dinner.id, ids) });
  };

  return (
    <TitledScreen
      aboveTabs
      gap={10}
      title="Our week"
      subtitle="Changes from everyone on the plan."
      subtitleType="bodyM">
      {news.map(renderNews)}
      {news.length === 0 && (
        <ThemedText type="bodyL" themeColor="textMuted">
          Nothing changed yet. Swaps, locks and groceries show up here.
        </ThemedText>
      )}

      {poll && isOpen ? (
        <>
          <ThemedText type="titleM" themeColor="textHeading" accessibilityRole="header">
            Vote on {pollLabel(poll.meal)}
          </ThemedText>
          {votes.map(({ recipe: id, voters }) => (
            <OptionRow
              key={id}
              role="radio"
              title={findRecipe(id)?.name ?? ''}
              detail={
                voters.length > 0 ? capitalize(joinPeople(voters.map(getName).sort(youFirst))) : 'No votes yet'
              }
              selected={voters.includes(shared.userId)}
              onPress={() => handleVote(id)}
            />
          ))}
          {canEdit && (
            <TextButton
              label={winner ? 'Use the winning meal' : 'End the vote'}
              onPress={handleEnd}
            />
          )}
        </>
      ) : null}
      {canStart ? (
        <ListRow
          title={`Vote on ${pollLabel(nextDinner)}`}
          detail="Everyone picks between two meals"
          action="Start"
          onPress={handleStart}
        />
      ) : null}
      <TextButton label="Manage household" onPress={() => router.push('/household')} />
    </TitledScreen>
  );
}

const youFirst = (a: string, b: string) => Number(b === 'You') - Number(a === 'You');

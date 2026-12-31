import type { Items } from './household';
import { parseMealKey, plural } from './week';

export type News = {
  /** In milliseconds. */
  at: number;
  kind: 'lock' | 'swap' | 'add' | 'skip' | 'plan' | 'basket';
  /** Which meal, such as "2/Dinner". */
  meal?: string;
  recipe?: string;
  count?: number;
};

/** From this many changed meals on, it is one line instead of one for each meal. */
const manyMeals = 4;
const oneDay = 24 * 60 * 60 * 1000;

const startsWith = (items: Items, prefix: string) =>
  Object.entries(items).filter(([key]) => key.startsWith(prefix));
/** Splits "meal/2026-12-28/4/Dinner" into the week and the rest. */
const parse = (key: string) => {
  const [, week, ...rest] = key.split('/');
  return { week, rest: rest.join('/') };
};

type Change = {
  synced: Items;
  changes: Items;
  userId: string;
  extras: Items;
  now?: number;
};

/** Turns the changes of this phone into news for the others, such as "locked Friday dinner". */
export function deriveNews({ synced, changes, userId, extras, now = Date.now() }: Change): Items {
  // The first time, everything is new.
  if (Object.keys(synced).length === 0) return {};
  const news: Items = {};
  const add = (week: string, id: string, item: Omit<News, 'at'>) => {
    news[`event/${week}/${userId}/${id}`] = { at: now, ...item };
  };

  const meals = startsWith(changes, 'meal/');
  if (meals.length >= manyMeals) {
    const { week } = parse(meals[0][0]);
    add(week, 'plan', { kind: 'plan', count: meals.filter(([, value]) => value !== null).length });
  } else {
    for (const [key, value] of meals) {
      const { week, rest } = parse(key);
      if (value === null) add(week, `meal/${rest}`, { kind: 'skip', meal: rest });
      else {
        const kind = synced[key] === undefined ? 'add' : 'swap';
        add(week, `meal/${rest}`, { kind, meal: rest, recipe: value as string });
      }
    }
  }

  for (const [key, value] of startsWith(changes, 'lock/')) {
    const { week, rest } = parse(key);
    if (value === true) {
      const recipe = (changes[`meal/${week}/${rest}`] ?? synced[`meal/${week}/${rest}`]) as string;
      add(week, `lock/${rest}`, { kind: 'lock', meal: rest, recipe });
      continue;
    }
    // Unlocked again, so it is not news anymore.
    for (const other of Object.keys(extras)) {
      if (other.startsWith(`event/${week}/`) && other.endsWith(`/lock/${rest}`)) news[other] = null;
    }
  }

  const basket = startsWith(changes, 'basket/');
  if (basket.length > 0) {
    const { week } = parse(basket[0][0]);
    const before = extras[`event/${week}/${userId}/basket`] as News | undefined;
    // One trip to the store is one line, that counts up.
    const start = before && now - before.at < oneDay ? (before.count ?? 0) : 0;
    const count = basket.reduce((sum, [, value]) => sum + (value === null ? -1 : 1), start);
    if (count > 0) add(week, 'basket', { kind: 'basket', count });
    else if (before) news[`event/${week}/${userId}/basket`] = null;
  }
  return news;
}

export type NewsItem = News & { key: string; userId: string };

/** The news of a week, newest first. */
export const getNews = (extras: Items, week: string): NewsItem[] =>
  startsWith(extras, `event/${week}/`)
    .map(([key, value]) => ({ ...(value as News), key, userId: key.split('/')[2] }))
    .sort((a, b) => b.at - a.at);

/** Such as "locked Friday dinner". */
export function describeNews({ kind, meal, count = 0 }: News, days: { weekday: string }[]) {
  const { day, type } = parseMealKey(meal ?? '0/Dinner');
  const name = `${days[day].weekday} ${type.toLowerCase()}`;
  if (kind === 'plan') return 'planned the week';
  if (kind === 'basket') return `checked off ${plural(count, 'item')}`;
  const verb = { lock: 'locked', swap: 'swapped', add: 'added', skip: 'skipped' }[kind];
  return `${verb} ${name}`;
}

/** The id keeps the votes of an earlier vote on the same meal apart. */
export type Poll = { id: string; meal: string; options: string[] };

/** A vote between a planned meal and one of the others. */
export const createPoll = (meal: string, planned: string, others: string[]): Poll => ({
  id: Date.now().toString(36),
  meal,
  options: [planned, others[Math.floor(Math.random() * others.length)]],
});

export const getPollKey = (week: string) => `poll/${week}`;
export const getVoteKey = (userId: string, week: string, pollId: string) =>
  `vote/${userId}/${week}/${pollId}`;

export const getPoll = (extras: Items, week: string) =>
  extras[getPollKey(week)] as Poll | undefined;

/** Who voted for each option, by account. */
export function getVotes(extras: Items, week: string, { id, options }: Poll) {
  const end = `/${week}/${id}`;
  const votes = startsWith(extras, 'vote/').filter(([key]) => key.endsWith(end));
  return options.map((recipe) => ({
    recipe,
    voters: votes.filter(([, value]) => value === recipe).map(([key]) => key.split('/')[1]),
  }));
}

/** The option with the most votes. Undefined when nobody voted, or when it is a tie. */
export function getWinner(votes: ReturnType<typeof getVotes>) {
  const [first, second] = [...votes].sort((a, b) => b.voters.length - a.voters.length);
  return first && first.voters.length > (second?.voters.length ?? 0) ? first.recipe : undefined;
}


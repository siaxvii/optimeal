import { deriveNews } from './activity';
import { cookbook, type DraftRecipe } from './cookbook';
import { household, isShared, resetHousehold, type Items, type Json, type Person } from './household';
import { showNotice } from './notice';
import {
  finishAnswers,
  getAnswers,
  getAnswersOwner,
  subscribe as subscribeToAnswers,
  syncAnswers,
  updateAnswers,
  type OnboardingAnswers,
} from './onboarding-answers';
import { planner } from './planner';
import { forWeek, shoppingStore } from './shopping';
import { supabase } from './supabase';
import { getToday, getWeekDates, parseMealKey } from './week';

/**
 * Keeps the plan the same on every phone in the household. The plan is cut into small pieces, such
 * as "meal/2026-12-28/4/Dinner". Only pieces that changed on this phone are sent, so changes from
 * others are never undone, and changes made without internet go along the next time.
 */

type Remote = {
  id: string;
  role: 'owner' | 'edit' | 'view';
  members: string[];
  items: Items;
};

const personal = ['person', 'avoid', 'diet', 'vote'];
/** Kept as they are, because only the shared plan has them. */
const extraKinds = ['poll', 'vote', 'event', 'recipe'];

const split = (key: string) => {
  const [kind, second = '', ...rest] = key.split('/');
  return { kind, second, rest: rest.join('/') };
};
/** The database gives the fields of an object back in another order. */
const toText = (value: Json | undefined) =>
  JSON.stringify(value, (_key, part) =>
    part !== null && typeof part === 'object' && !Array.isArray(part)
      ? Object.fromEntries(Object.entries(part).sort(([a], [b]) => (a < b ? -1 : 1)))
      : part
  );
const isSame = (a: Json | undefined, b: Json | undefined) => toText(a) === toText(b);
const getThisWeek = () => getWeekDates(getToday()).days[0].key;

/** Weeks that are over stay as they are. */
function isOver(key: string) {
  const { kind, second, rest } = split(key);
  const week = kind === 'vote' ? rest.slice(0, 10) : second;
  return /^\d{4}-\d{2}-\d{2}$/.test(week) && week < getThisWeek();
}

const pickKeys = (items: Items, test: (key: string) => boolean): Items =>
  Object.fromEntries(Object.entries(items).filter(([key]) => test(key)));

const fromPerson = (id: string, { name, diets, neverInclude }: Omit<Person, 'id'>): Items => ({
  [`person/${id}`]: { name },
  ...Object.fromEntries(diets.map((item) => [`diet/${id}/${item}`, true])),
  ...Object.fromEntries(neverInclude.map((item) => [`avoid/${id}/${item}`, true])),
});

/** Everything on this phone that belongs to the household, in pieces. */
function collect(userId: string): Items {
  const answers = getAnswers();
  const home = household.get();
  const items: Items = {
    ...pickKeys(home.extras, (key) => !isOver(key)),
    ...fromPerson(userId, {
      name: home.myName,
      diets: answers.diets,
      neverInclude: answers.neverInclude,
    }),
    'setting/living': { household: answers.household, familyServings: answers.familyServings },
  };
  for (const person of home.people) Object.assign(items, fromPerson(person.id, person));
  for (const type of home.ownMeals) items[`own/${type}`] = true;

  const thisWeek = getThisWeek();
  const { own } = cookbook.get();
  for (const [week, { meals, locked }] of Object.entries(planner.get().weeks)) {
    if (week < thisWeek) continue;
    for (const [key, id] of Object.entries(meals)) {
      if (!isShared(home, parseMealKey(key).type)) continue;
      items[`meal/${week}/${key}`] = id;
      if (locked.includes(key)) items[`lock/${week}/${key}`] = true;
      const draft = own.find((recipe) => recipe.id === id);
      // Photos stay on this phone.
      if (draft) items[`recipe/${id}`] = withoutPhotos(draft);
    }
  }

  // Recipes from others only stay while they are planned.
  const planned = new Set(Object.values(items).filter((value) => typeof value === 'string'));
  for (const key of Object.keys(items)) {
    if (key.startsWith('recipe/') && !planned.has(split(key).second)) delete items[key];
  }

  const { basket, typed } = forWeek(shoppingStore.get(), thisWeek);
  for (const id of basket) items[`basket/${thisWeek}/${id}`] = true;
  for (const { id, name, amount } of typed) items[`typed/${thisWeek}/${id}`] = { name, amount };
  return items;
}

const withoutPhotos = (draft: DraftRecipe): Json =>
  JSON.parse(
    JSON.stringify({
      ...draft,
      photo: undefined,
      steps: draft.steps.map((step) => ({ ...step, photo: undefined })),
    })
  );

/** Puts the pieces back in the plan, the shopping list and the household. */
function apply(items: Items, userId: string) {
  const people = new Map<string, Person>();
  const ownMeals: string[] = [];
  const weeks: Record<string, { meals: Record<string, string>; locked: string[] }> = {};
  const basket: string[] = [];
  const typed: { id: string; name: string; amount: string }[] = [];
  const thisWeek = getThisWeek();
  const getWeek = (week: string) => (weeks[week] ??= { meals: {}, locked: [] });
  const getPerson = (id: string) => {
    const person = people.get(id) ?? { id, name: 'Someone', diets: [], neverInclude: [] };
    people.set(id, person);
    return person;
  };

  for (const [key, value] of Object.entries(items)) {
    if (isOver(key)) continue;
    const { kind, second, rest } = split(key);
    if (kind === 'person') getPerson(second).name = (value as { name: string }).name || 'Someone';
    else if (kind === 'avoid') getPerson(second).neverInclude.push(rest);
    else if (kind === 'diet') getPerson(second).diets.push(rest);
    else if (kind === 'own') ownMeals.push(second);
    else if (kind === 'meal') getWeek(second).meals[rest] = value as string;
    else if (kind === 'lock') getWeek(second).locked.push(rest);
    else if (kind === 'basket' && second === thisWeek) basket.push(rest);
    else if (kind === 'typed' && second === thisWeek) {
      typed.push({ id: rest, ...(value as { name: string; amount: string }) });
    }
  }

  // Your own needs come from your answers.
  const me = people.get(userId);
  people.delete(userId);
  const home = household.get();
  const next = {
    people: [...people.values()].sort((a, b) => a.name.localeCompare(b.name)),
    ownMeals,
    myName: home.myName || (me && me.name !== 'Someone' ? me.name : ''),
    extras: pickKeys(items, (key) => extraKinds.includes(split(key).kind) && !isOver(key)),
  };
  if (JSON.stringify({ ...home, ...next }) !== JSON.stringify(home)) household.set(next);

  // Meals that everyone picks for themselves are not part of the household.
  const before = planner.get().weeks;
  const after = { ...before };
  for (const week of new Set([...Object.keys(before), ...Object.keys(weeks)])) {
    if (week < thisWeek) continue;
    const isMine = (key: string) => !isShared(next, parseMealKey(key).type);
    const shared = weeks[week] ?? { meals: {}, locked: [] };
    const current = before[week];
    after[week] = {
      meals: {
        ...Object.fromEntries(Object.entries(current?.meals ?? {}).filter(([key]) => isMine(key))),
        ...shared.meals,
      },
      locked: [
        ...(current?.locked ?? []).filter(isMine),
        ...shared.locked.filter((key) => shared.meals[key]),
      ],
    };
    if (current && isSameWeek(current, after[week])) after[week] = current;
  }
  if (Object.keys(after).some((week) => after[week] !== before[week])) planner.set({ weeks: after });

  // Someone who only looks has a basket of their own.
  if (household.get().shared?.role !== 'view') {
    const list = forWeek(shoppingStore.get(), thisWeek);
    const isChanged =
      !isSame([...list.basket].sort(), basket.sort()) ||
      !isSame(list.typed.map(({ id }) => id).sort(), typed.map(({ id }) => id).sort());
    if (isChanged) shoppingStore.set({ ...list, basket, typed });
  }

  const living = items['setting/living'] as
    | Pick<OnboardingAnswers, 'household' | 'familyServings'>
    | undefined;
  const answers = getAnswers();
  if (
    living &&
    (living.household !== answers.household || living.familyServings !== answers.familyServings)
  ) {
    updateAnswers(living);
    void finishAnswers();
  }
}

type Week = { meals: Record<string, string>; locked: string[] };
const isSameWeek = (a: Week, b: Week) => {
  const sort = ({ meals, locked }: Week) =>
    JSON.stringify([Object.entries(meals).sort(), [...locked].sort()]);
  return sort(a) === sort(b);
};

/** The pieces that differ from the last sync. null means removed. */
function getChanges(local: Items, userId: string): Items {
  const { synced, shared } = household.get();
  const mayChange = (key: string) =>
    !isOver(key) &&
    (shared?.role !== 'view' ||
      (personal.includes(split(key).kind) && split(key).second === userId));
  const changes: Items = {};
  for (const key of new Set([...Object.keys(local), ...Object.keys(synced)])) {
    if (mayChange(key) && !isSame(local[key], synced[key])) changes[key] = local[key] ?? null;
  }
  return changes;
}

const callSync = async (changes: Items) => {
  const { data, error } = await supabase.rpc('sync_household', { changes });
  if (error) throw error;
  return data as Remote | null;
};

/** Keeps the people, without their accounts, so their allergies still count. */
function stopSharing() {
  const { people } = household.get();
  household.set({
    people: people.map((person, index) => ({ ...person, id: `${Date.now().toString(36)}${index}` })),
    shared: null,
    synced: {},
    extras: {},
  });
}

async function sync(isPolling: boolean) {
  const { data } = await supabase.auth.getSession();
  const userId = data.session?.user.id;
  if (!userId) return;
  // Without the answers of this account, their allergies would look like they were removed.
  if (getAnswersOwner() !== userId) return;
  if (household.get().shared && household.get().shared?.userId !== userId) resetHousehold();

  const { shared, synced } = household.get();
  const sent = collect(userId);
  const own = shared ? getChanges(sent, userId) : {};
  if (!isPolling && Object.keys(own).length === 0) return;

  const news = shared ? deriveNews({ synced, changes: own, userId, extras: household.get().extras }) : {};
  let remote = await callSync({ ...own, ...news });
  if (!remote) {
    if (shared) {
      stopSharing();
      showNotice('You’re no longer on the shared plan. Your week is still here.');
    }
    return;
  }

  const { id, role, members } = remote;
  if (shared?.id !== id) {
    const isNew = role === 'owner' && Object.keys(remote.items).length === 0;
    household.set({ shared: { id, role, userId, members }, synced: {} });
    if (isNew) {
      // The first time, this phone has the plan.
      remote = (await callSync(collect(userId))) ?? remote;
    } else {
      // The plan of the household takes the place of the one here. People who are only on this
      // phone go along, so their allergies are not forgotten.
      const names = Object.entries(remote.items)
        .filter(([key]) => key.startsWith('person/'))
        .map(([, value]) => (value as { name: string }).name.toLowerCase());
      for (const person of household.get().people) {
        for (const key of Object.keys(fromPerson(person.id, person))) delete sent[key];
        if (role === 'view' || names.includes(person.name.toLowerCase())) {
          household.set({
            people: household.get().people.filter((other) => other.id !== person.id),
          });
        }
      }
    }
  } else if (!isSame(shared.members, members) || shared.role !== role) {
    household.set({ shared: { id, role, userId, members } });
  }

  // Changes made while waiting for the answer stay, and go along next time.
  const now = collect(userId);
  const merged: Items = { ...remote.items };
  for (const key of new Set([...Object.keys(now), ...Object.keys(sent)])) {
    if (isSame(now[key], sent[key]) || (role === 'view' && !personal.includes(split(key).kind))) continue;
    if (now[key] === undefined) delete merged[key];
    else merged[key] = now[key];
  }
  household.set({ synced: remote.items });
  apply(merged, userId);
}

let queue: Promise<void> = Promise.resolve();
let hasWarned = false;

function run(isPolling: boolean) {
  queue = queue
    .then(() => sync(isPolling))
    .then(() => {
      hasWarned = false;
    })
    .catch((error) => {
      // Everything is still on this phone, and is tried again.
      const isMissing = error?.code === 'PGRST202';
      if (!hasWarned && !isMissing) console.warn('Could not sync the household', error?.message ?? error);
      hasWarned = true;
    });
  return queue;
}

/** Sends what changed here, and brings in what changed elsewhere. Runs one at a time. */
export const syncHousehold = () => run(true);

const changeDelay = 600;
const pollDelay = 8_000;

/** Starts syncing after every change, and every few seconds while the plan is shared. */
export function startHouseholdSync() {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const handleChange = () => {
    if (!household.get().shared) return;
    clearTimeout(timer);
    timer = setTimeout(() => void run(false), changeDelay);
  };
  const stops = [
    planner.subscribe(handleChange),
    shoppingStore.subscribe(handleChange),
    household.subscribe(handleChange),
    subscribeToAnswers(handleChange),
  ];
  const poll = setInterval(() => {
    if (household.get().shared) void run(true);
  }, pollDelay);
  return () => {
    stops.forEach((stop) => stop());
    clearTimeout(timer);
    clearInterval(poll);
  };
}

/** Clears a shared household after signing out. People who are only on this phone stay. */
export function clearSharedHousehold() {
  if (household.get().shared) resetHousehold();
}

export type InviteRole = 'edit' | 'view';

/** Turns an error from the server into something to show. */
function toMessage(error: { message?: string; code?: string; name?: string }) {
  const messages: Record<string, string> = {
    invalid_invite: 'This code doesn’t work anymore. Ask for a new one.',
    already_joined: 'You’re already on this plan.',
    other_household: 'You’re on another plan. Leave that one first.',
    not_owner: 'Only the person who started the plan can do this.',
    too_many_invites: 'You have too many open invites. Wait until one is used.',
  };
  const known = Object.keys(messages).find((key) => error.message?.includes(key));
  if (known) return messages[known];
  // The functions are not in the database yet. See supabase/migrations.
  if (error.code === 'PGRST202') return 'Sharing isn’t set up yet. Try again later.';
  if (/fetch|network/i.test(error.message ?? '')) {
    return 'Can’t connect. Check your internet and try again.';
  }
  return 'Something went wrong. Try again.';
}

async function call<T>(name: string, args: Record<string, unknown> = {}) {
  const { data, error } = await supabase.rpc(name, args);
  if (!error) return { data: data as T, error: undefined };
  console.warn(`${name} failed`, error.message);
  return { data: undefined, error: toMessage(error) };
}

export async function createInvite(role: InviteRole, name: string) {
  household.set({ myName: name });
  await syncAnswers();
  const result = await call<string>('create_household_invite', { invite_role: role });
  if (result.data) await syncHousehold();
  return result;
}

export type Invite = {
  role: InviteRole;
  owner: string | null;
  /** People without an account. One of them can be you. */
  people: { id: string; name: string }[];
};

/** Codes are typed over from a message, so spaces and dashes don't matter. */
export const cleanCode = (code: string) => code.toUpperCase().replace(/[^0-9A-F]/g, '');
export const formatCode = (code: string) => code.match(/.{1,4}/g)?.join('-') ?? '';

export const lookUpInvite = (code: string) =>
  call<Invite | null>('look_up_household_invite', { invite_code: cleanCode(code) });

/** Joins a household, as one of the people in it or as someone new. */
export async function joinHousehold(code: string, name: string, personId?: string) {
  const result = await call<{ avoid: string[]; diet: string[] }>('join_household', {
    invite_code: cleanCode(code),
    person_name: name,
    person_id: personId ?? null,
  });
  if (result.error !== undefined) return result.error;

  // What was filled in for them counts too, so no allergy gets lost.
  const { diets, neverInclude } = getAnswers();
  const add = (list: string[], more: string[] = []) => [...new Set([...list, ...more])];
  updateAnswers({
    diets: add(diets, result.data?.diet),
    neverInclude: add(neverInclude, result.data?.avoid),
  });
  await finishAnswers();
  // Leaves the household that this phone knew, if there was one.
  household.set({ myName: name, shared: null, synced: {}, extras: {} });
  await syncHousehold();
}

export async function leaveHousehold() {
  const { error } = await call('leave_household');
  if (error === undefined) stopSharing();
  return error;
}

export async function removeMember(id: string) {
  const { error } = await call('remove_household_member', { member_id: id });
  if (error !== undefined) return error;
  household.set({ people: household.get().people.filter((person) => person.id !== id) });
  await syncHousehold();
}

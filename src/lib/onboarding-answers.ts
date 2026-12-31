import './local-storage';

import { supabase } from './supabase';

export type OnboardingAnswers = {
  household: 'solo' | 'partner' | 'family' | 'varies';
  /** Only used when the household is a family. */
  familyServings: string;
  kids: string;
  /** Empty means no restrictions. */
  diets: string[];
  /** Allergens and intolerances. Recipes with these are never shown. */
  neverInclude: string[];
  /** Ingredients to leave out when possible. */
  avoid: string[];
  weeknightTime: string;
  skill: string;
  equipment: string[];
  cuisines: string[];
  /** The meals to plan, such as "Dinner". */
  mealTypes: string[];
  /** Low FODMAP is done in phases. The end is a date, such as "2027-02-03". */
  fodmap: { phase: 'low' | 'reintroduction' | 'own'; ends?: string } | null;
  nutrition: 'balanced' | 'targets' | 'protein';
  /** Digits only. Only used when nutrition is "targets". */
  targets: { calories: string; protein: string; carbs: string; fat: string };
  /** A setting is undefined until it is changed, and follows the phone until then. */
  comfort: {
    largerText?: boolean;
    higherContrast?: boolean;
    reduceMotion?: boolean;
    readAloud?: boolean;
    hideCalories?: boolean;
  };
  units: string;
};

// Allergies, dislikes and cuisines start empty, so nobody gets an answer they did not give.
const initialAnswers: OnboardingAnswers = {
  household: 'partner',
  familyServings: '4',
  kids: 'No',
  diets: [],
  neverInclude: [],
  avoid: [],
  weeknightTime: '30 min',
  skill: 'Comfortable',
  equipment: ['Stovetop', 'Oven', 'Microwave'],
  cuisines: [],
  mealTypes: ['Breakfast', 'Lunch', 'Dinner'],
  fodmap: null,
  nutrition: 'balanced',
  targets: { calories: '', protein: '', carbs: '', fat: '' },
  comfort: {},
  units: 'US',
};

type SavedAnswers = {
  answers: OnboardingAnswers;
  /** The account these answers belong to, or null for a guest. */
  ownerId: string | null;
  /** Onboarding was finished, but the account does not have these answers yet. */
  needsUpload: boolean;
};

const storageKey = 'onboarding-answers';
const table = 'onboarding_answers';
const emptyState: SavedAnswers = { answers: initialAnswers, ownerId: null, needsUpload: false };

// The web version also renders on a server, which has nothing saved.
const canStore = typeof window !== 'undefined';

/** Fills in questions that were added after the answers were saved. */
function withDefaults(answers: Partial<OnboardingAnswers>): OnboardingAnswers {
  return {
    ...initialAnswers,
    ...answers,
    targets: { ...initialAnswers.targets, ...answers.targets },
  };
}

function load(): SavedAnswers {
  if (!canStore) return emptyState;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null') as SavedAnswers | null;
    return saved ? { ...saved, answers: withDefaults(saved.answers) } : emptyState;
  } catch {
    return emptyState;
  }
}

let state = load();
const listeners = new Set<() => void>();

function setState(next: SavedAnswers) {
  state = next;
  if (canStore) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch (error) {
      console.warn('Could not save the answers on this device', error);
    }
  }
  listeners.forEach((listener) => listener());
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const getAnswers = () => state.answers;
/** The account these answers belong to, or null for a guest. */
export const getAnswersOwner = () => state.ownerId;
export const getInitialAnswers = () => initialAnswers;

export function updateAnswers(changes: Partial<OnboardingAnswers>) {
  setState({ ...state, answers: { ...state.answers, ...changes } });
}

async function getUserId() {
  const { data } = await supabase.auth.getSession();
  return data.session?.user.id ?? null;
}

/** Marks the answers as done, and saves them to the account when someone is signed in. */
export async function finishAnswers() {
  // Saved on the device first, so nothing is lost if the upload fails.
  setState({ ...state, needsUpload: true });
  const ownerId = await getUserId();
  setState({ ...state, ownerId });
  await syncAnswers();
}

async function sync() {
  const userId = await getUserId();
  if (!userId) return;

  // Never mix up two people who use the same device.
  if (state.ownerId !== null && state.ownerId !== userId) setState(emptyState);

  const before = state;
  const isOwnUpload = before.needsUpload && before.ownerId === userId;

  if (!isOwnUpload) {
    const { data, error } = await supabase
      .from(table)
      .select('answers')
      .eq('user_id', userId)
      .maybeSingle();
    if (error) throw error;
    // Something was answered in the meantime. The next sync picks it up.
    if (state !== before) return;
    if (data) {
      const saved = withDefaults(data.answers);
      // The account wins over answers given as a guest, except that no allergy is ever dropped.
      const missing = before.needsUpload
        ? before.answers.neverInclude.filter((item) => !saved.neverInclude.includes(item))
        : [];
      const neverInclude = [...saved.neverInclude, ...missing];
      setState({
        answers: { ...saved, neverInclude },
        ownerId: userId,
        needsUpload: missing.length > 0,
      });
    } else {
      setState({ ...before, ownerId: userId });
    }
    if (!state.needsUpload) return;
  }

  const { answers } = state;
  const { error } = await supabase
    .from(table)
    .upsert({ user_id: userId, answers, updated_at: new Date().toISOString() });
  if (error) throw error;
  // Answers that changed during the upload stay marked, so they are sent next time.
  const isUnchanged = state.answers === answers;
  setState({ ...state, ownerId: userId, needsUpload: state.needsUpload && !isUnchanged });
}

let queue: Promise<void> = Promise.resolve();

/** Uploads finished answers, or brings back the ones in the account. Runs one at a time. */
export function syncAnswers() {
  queue = queue.then(sync).catch((error) => {
    // Still on the device. Tried again the next time the app opens or someone signs in.
    console.warn('Could not sync the answers with the account', error?.message ?? error);
  });
  return queue;
}

/** Clears the answers after signing out, unless the account does not have them yet. */
export function clearSyncedAnswers() {
  if (!state.needsUpload) setState(emptyState);
}

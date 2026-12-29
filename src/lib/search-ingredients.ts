import { ingredients } from '@/constants/ingredients';

const maxResults = 4;

/** Matches from the start of any word. Falls back to what was typed, so anything can be added. */
export function searchIngredients(query: string) {
  const text = query.trim().toLowerCase();
  if (!text) return [];
  const matches = ingredients.filter((name) => ` ${name.toLowerCase()}`.includes(` ${text}`));
  if (matches.length === 0) return [text[0].toUpperCase() + text.slice(1)];
  return matches.slice(0, maxResults);
}

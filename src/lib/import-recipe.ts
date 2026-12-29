import { parseRecipePage, type ImportedRecipe } from './recipe-text';

/** Adds https:// when it is missing. Returns undefined when the text is not a web address. */
export function toWebAddress(text: string) {
  const trimmed = text.trim();
  const address = /^[a-z][a-z\d+.-]*:/i.test(trimmed) && !/^[\w.-]+:\d/.test(trimmed)
    ? trimmed.replace(/^http:/i, 'https:')
    : `https://${trimmed}`;
  try {
    const url = new URL(address);
    return url.protocol === 'https:' && /^[^.\s]+(\.[^.\s]+)+$/.test(url.hostname) ? url : undefined;
  } catch {
    return undefined;
  }
}

/** Such as "example.com". */
export const getSiteName = (url: URL) => url.hostname.replace(/^www\./, '');

/**
 * Reads a recipe page straight from the phone. In a browser most sites block this, so it only
 * works well in the app.
 */
export async function importRecipe(url: URL): Promise<ImportedRecipe> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15_000);
  try {
    const response = await fetch(url.href, {
      signal: controller.signal,
      headers: { Accept: 'text/html' },
    });
    if (!response.ok) throw new Error(`The site answered with ${response.status}`);
    return parseRecipePage(await response.text());
  } finally {
    clearTimeout(timer);
  }
}

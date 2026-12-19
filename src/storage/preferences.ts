import type { Language, ThemeChoice } from '../types/github';
import { isValidLogin } from '../domain/snapshots';
import { readItem, readJson, removeItem, writeItem } from './browserStorage';

export const APP_PREFIX = 'whodisgit_';
// index.html loads public/theme-init.js, which reads this key before React starts.
const THEME_KEY = 'whodisgit_theme';
const LANGUAGE_KEY = 'whodisgit_lang';
const USERNAME_KEY = 'whodisgit_username';
const RECENT_KEY = 'whodisgit_recent';
const LEGACY_TOKEN_KEY = 'whodisgit_pat';
const MAX_RECENT = 5;

const LANGUAGES: readonly Language[] = ['tr', 'en', 'es', 'de', 'fr'];

export function loadThemeChoice(): ThemeChoice {
  const saved = readItem(THEME_KEY);
  return saved === 'dark' || saved === 'light' ? saved : 'system';
}
/** Following the system is the state without a saved choice. */
export function saveThemeChoice(choice: ThemeChoice): void {
  if (choice === 'system') removeItem(THEME_KEY);
  else writeItem(THEME_KEY, choice);
}

export const loadLanguage = (): Language => LANGUAGES.find((language) => language === readItem(LANGUAGE_KEY)) ?? 'tr';
export const saveLanguage = (language: Language): boolean => writeItem(LANGUAGE_KEY, language);

export const loadUsername = (): string | null => readItem(USERNAME_KEY);
export function saveUsername(username: string | null): void {
  if (username) writeItem(USERNAME_KEY, username);
  else removeItem(USERNAME_KEY);
}

export function loadRecentSearches(): string[] {
  const saved = readJson(RECENT_KEY);
  return Array.isArray(saved) ? saved.filter(isValidLogin).slice(0, MAX_RECENT) : [];
}

export function addRecentSearch(login: string): string[] {
  const recent = [login, ...loadRecentSearches().filter((entry) => entry.toLowerCase() !== login.toLowerCase())].slice(0, MAX_RECENT);
  writeItem(RECENT_KEY, JSON.stringify(recent));
  return recent;
}

export function removeRecentSearch(login: string): string[] {
  const recent = loadRecentSearches().filter((entry) => entry !== login);
  writeItem(RECENT_KEY, JSON.stringify(recent));
  return recent;
}

/** Releases up to 1.1 could persist the token in plain text. Returns whether one was removed. */
export function purgeLegacyToken(): boolean {
  const existed = readItem(LEGACY_TOKEN_KEY) !== null;
  removeItem(LEGACY_TOKEN_KEY);
  return existed;
}

export function deleteAllLocalData(): boolean {
  try {
    const keys = Array.from({ length: localStorage.length }, (_, index) => localStorage.key(index));
    for (const key of keys) if (key?.startsWith(APP_PREFIX)) localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

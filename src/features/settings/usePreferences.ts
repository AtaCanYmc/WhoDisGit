import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from 'react';
import { loadLanguage, loadThemeChoice, saveLanguage, saveThemeChoice } from '../../storage/preferences';
import type { Language, ThemeChoice, ThemeMode } from '../../types/github';

const systemDark = (): MediaQueryList => window.matchMedia('(prefers-color-scheme: dark)');
const subscribeToSystem = (onChange: () => void): (() => void) => {
  const query = systemDark();
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};

export function usePreferences() {
  const [themeChoice, setThemeChoiceState] = useState<ThemeChoice>(loadThemeChoice);
  const [lang, setLangState] = useState<Language>(loadLanguage);
  const systemTheme: ThemeMode = useSyncExternalStore(subscribeToSystem, () => systemDark().matches) ? 'dark' : 'light';
  const theme = themeChoice === 'system' ? systemTheme : themeChoice;

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    document.querySelector('meta[name="color-scheme"]')?.setAttribute('content', theme);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(root).getPropertyValue('--canvas'));
  }, [theme]);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Saved only on an explicit choice, so "delete all local data" stays deleted.
  const setThemeChoice = (next: ThemeChoice): void => {
    setThemeChoiceState(next);
    saveThemeChoice(next);
  };
  const setLang = (next: Language): void => {
    setLangState(next);
    saveLanguage(next);
  };
  return { theme, themeChoice, setThemeChoice, lang, setLang };
}

import { useEffect, useState } from 'react';
import { loadLanguage, loadTheme, saveLanguage, saveTheme } from '../../storage/preferences';
import type { Language, ThemeMode } from '../../types/github';

export function usePreferences() {
  const [theme, setThemeState] = useState<ThemeMode>(loadTheme);
  const [lang, setLangState] = useState<Language>(loadLanguage);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.querySelector('meta[name="color-scheme"]')?.setAttribute('content', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Saved only on an explicit choice, so "delete all local data" stays deleted.
  const setTheme = (next: ThemeMode): void => {
    setThemeState(next);
    saveTheme(next);
  };
  const setLang = (next: Language): void => {
    setLangState(next);
    saveLanguage(next);
  };
  return { theme, setTheme, lang, setLang };
}

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { DEFAULT_LANGUAGE, loadedTexts, loadTexts, type TranslationSchema } from '../../i18n/translations';
import { loadLanguage, loadThemeChoice, saveLanguage, saveThemeChoice } from '../../storage/preferences';
import type { Language, ThemeChoice, ThemeMode } from '../../types/github';

const systemDark = (): MediaQueryList => window.matchMedia('(prefers-color-scheme: dark)');
const subscribeToSystem = (onChange: () => void): (() => void) => {
  const query = systemDark();
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};

interface Texts {
  lang: Language;
  t: TranslationSchema;
}

/** `main.tsx` loads the saved language before the first render. When that fails, the page is in the default language. */
function initialTexts(): Texts {
  const saved = loadLanguage();
  const t = loadedTexts(saved);
  return t ? { lang: saved, t } : { lang: DEFAULT_LANGUAGE, t: loadedTexts(DEFAULT_LANGUAGE)! };
}

export function usePreferences() {
  const [themeChoice, setThemeChoiceState] = useState<ThemeChoice>(loadThemeChoice);
  const [{ lang, t }, setTexts] = useState(initialTexts);
  const [hasLanguageFailed, setHasLanguageFailed] = useState(false);
  const latestChoice = useRef<Language>(lang);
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
    latestChoice.current = next;
    setHasLanguageFailed(false);
    loadTexts(next).then(
      (texts) => {
        if (latestChoice.current !== next) return; // Another one was chosen in the meantime.
        setTexts({ lang: next, t: texts });
        saveLanguage(next);
      },
      () => {
        if (latestChoice.current === next) setHasLanguageFailed(true);
      },
    );
  };
  return { theme, themeChoice, setThemeChoice, lang, setLang, hasLanguageFailed, t };
}

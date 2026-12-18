import React, { useLayoutEffect, useRef } from 'react';
import { X, Sun, Moon, Check } from 'lucide-react';
import { translations } from '../../i18n/translations';
import type { Language, ThemeMode } from '../../types/github';
import { APP_VERSION } from '../../version';
import { LocalDataSection } from './LocalDataSection';

interface SettingsModalProps {
  onClose: () => void;
  theme: ThemeMode;
  onThemeChange: (newTheme: ThemeMode) => void;
  lang: Language;
  onLanguageChange: (newLang: Language) => void;
  onLocalDataDeleted: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  onClose,
  theme,
  onThemeChange,
  lang,
  onLanguageChange,
  onLocalDataDeleted
}) => {
  const t = translations[lang];

  const dialogRef = useRef<HTMLDialogElement>(null);

  // showModal() provides the focus trap, Escape handling and focus restoration.
  // A layout effect, because close() restores focus only while the dialog is still attached.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="settings-modal-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl overscroll-contain backdrop:bg-slate-950/60"
    >
      <div className="p-6 space-y-6">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <h2
                id="settings-modal-title"
                className="text-base font-semibold text-slate-900 dark:text-slate-100"
              >
                {t.settingsTitle}
              </h2>
              <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                v{APP_VERSION}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              {t.settingsDesc}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:focus-visible:outline-slate-100"
            aria-label={t.closeBtn}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Section 1: Theme */}
        <div className="space-y-2.5">
          <h3 className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            {t.themeSection}
          </h3>
          <div className="grid grid-cols-2 gap-2.5">
            {/* Dark Theme Button */}
            <button
              type="button"
              aria-pressed={theme === 'dark'}
              onClick={() => onThemeChange('dark')}
              className={`p-3 rounded-lg border text-left flex items-center justify-between transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:focus-visible:outline-slate-100 ${
                theme === 'dark'
                  ? 'border-slate-900 dark:border-slate-100 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 font-medium'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-600 dark:text-slate-400'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Moon className="w-4 h-4 text-slate-700 dark:text-slate-300" />
                <span className="text-xs">{t.themeDark}</span>
              </div>
              {theme === 'dark' && <Check className="w-3.5 h-3.5 text-slate-900 dark:text-slate-100" />}
            </button>

            {/* Light Theme Button */}
            <button
              type="button"
              aria-pressed={theme === 'light'}
              onClick={() => onThemeChange('light')}
              className={`p-3 rounded-lg border text-left flex items-center justify-between transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:focus-visible:outline-slate-100 ${
                theme === 'light'
                  ? 'border-slate-900 dark:border-slate-100 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 font-medium'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-600 dark:text-slate-400'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Sun className="w-4 h-4 text-amber-500" />
                <span className="text-xs">{t.themeLight}</span>
              </div>
              {theme === 'light' && <Check className="w-3.5 h-3.5 text-slate-900 dark:text-slate-100" />}
            </button>
          </div>
        </div>

        {/* Section 2: Language */}
        <div className="space-y-2.5">
          <h3 className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            {t.languageSection}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {[
              { code: 'tr' as const, native: 'Türkçe' },
              { code: 'en' as const, native: 'English' },
              { code: 'es' as const, native: 'Español' },
              { code: 'de' as const, native: 'Deutsch' },
              { code: 'fr' as const, native: 'Français' },
            ].map((l) => (
              <button
                key={l.code}
                type="button"
                aria-pressed={lang === l.code}
                onClick={() => onLanguageChange(l.code)}
                className={`p-2.5 rounded-lg border text-left flex items-center justify-between transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:focus-visible:outline-slate-100 ${
                  lang === l.code
                    ? 'border-slate-900 dark:border-slate-100 bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 font-medium'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-600 dark:text-slate-400'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 uppercase">
                    {l.code}
                  </span>
                  <span className="text-xs font-medium">{l.native}</span>
                </div>
                {lang === l.code && <Check className="w-3.5 h-3.5 text-slate-900 dark:text-slate-100" />}
              </button>
            ))}
          </div>
        </div>

        <LocalDataSection onDeleted={onLocalDataDeleted} t={t} />

        {/* Modal Footer */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:hover:bg-white dark:text-slate-950 text-xs font-semibold rounded-lg transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:focus-visible:outline-slate-100"
          >
            {t.closeBtn}
          </button>
        </div>
      </div>
    </dialog>
  );
};

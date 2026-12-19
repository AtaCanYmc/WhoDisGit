import type React from 'react';
import { X } from 'lucide-react';
import type { TranslationSchema } from '../../i18n/translations';
import { Button, IconButton } from '../../shared/components/Button';
import { ChoiceList } from '../../shared/components/ChoiceList';
import { Dialog } from '../../shared/components/Dialog';
import { Notice } from '../../shared/components/Notice';
import type { Language, ThemeChoice } from '../../types/github';
import { APP_VERSION } from '../../version';
import { LocalDataSection } from './LocalDataSection';

const LANGUAGES: { value: Language; label: string }[] = [
  { value: 'tr', label: 'Türkçe' },
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Español' },
  { value: 'de', label: 'Deutsch' },
  { value: 'fr', label: 'Français' },
];

interface SettingsModalProps {
  onClose: () => void;
  themeChoice: ThemeChoice;
  onThemeChange: (choice: ThemeChoice) => void;
  lang: Language;
  onLanguageChange: (lang: Language) => void;
  hasLanguageFailed: boolean;
  t: TranslationSchema;
  onHistoryChanged: () => void;
  onLocalDataDeleted: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ onClose, themeChoice, onThemeChange, lang, onLanguageChange, hasLanguageFailed, t, onHistoryChanged, onLocalDataDeleted }) => {
  return (
    <Dialog labelledBy="settings-modal-title" onClose={onClose}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="settings-modal-title" className="type-wide text-heading font-semibold">
            {t.settingsTitle}
          </h2>
          <p className="mt-1 text-small text-muted">
            {t.settingsDesc} (v{APP_VERSION})
          </p>
        </div>
        <IconButton onClick={onClose} aria-label={t.closeBtn} className="-mt-1 -mr-2">
          <X className="size-5" strokeWidth={1.75} aria-hidden="true" />
        </IconButton>
      </div>

      <div className="space-y-3">
        <h3 className="text-body font-semibold">{t.themeSection}</h3>
        <ChoiceList
          label={t.themeSection}
          choices={[
            { value: 'system', label: t.themeSystem },
            { value: 'dark', label: t.themeDark },
            { value: 'light', label: t.themeLight },
          ]}
          value={themeChoice}
          onChange={onThemeChange}
        />
      </div>

      <div className="space-y-3">
        <h3 className="text-body font-semibold">{t.languageSection}</h3>
        <ChoiceList label={t.languageSection} choices={LANGUAGES} value={lang} onChange={onLanguageChange} />
        {hasLanguageFailed && (
          <Notice tone="bad" role="alert">
            {t.languageFailed}
          </Notice>
        )}
      </div>

      <LocalDataSection onHistoryChanged={onHistoryChanged} onDeleted={onLocalDataDeleted} t={t} />

      <div className="flex justify-end border-t border-line pt-5">
        <Button onClick={onClose}>{t.closeBtn}</Button>
      </div>
    </Dialog>
  );
};

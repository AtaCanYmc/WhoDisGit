import de from '../i18n/locales/de';
import en from '../i18n/locales/en';
import es from '../i18n/locales/es';
import fr from '../i18n/locales/fr';
import tr from '../i18n/locales/tr';
import deWorkspace from '../i18n/locales/workspace-de';
import enWorkspace from '../i18n/locales/workspace-en';
import esWorkspace from '../i18n/locales/workspace-es';
import frWorkspace from '../i18n/locales/workspace-fr';
import trWorkspace from '../i18n/locales/workspace-tr';
import type { Language, WorkspaceTexts } from '../i18n/translations';

/** All languages at once. The app loads only the one that it shows. */
export const translations: Record<Language, WorkspaceTexts> = {
  tr: { ...tr, ...trWorkspace },
  en: { ...en, ...enWorkspace },
  es: { ...es, ...esWorkspace },
  de: { ...de, ...deWorkspace },
  fr: { ...fr, ...frWorkspace },
};

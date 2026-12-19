import de from '../i18n/locales/de';
import en from '../i18n/locales/en';
import es from '../i18n/locales/es';
import fr from '../i18n/locales/fr';
import tr from '../i18n/locales/tr';
import type { Language, TranslationSchema } from '../i18n/translations';

/** All languages at once. The app loads only the one that it shows. */
export const translations: Record<Language, TranslationSchema> = { tr, en, es, de, fr };

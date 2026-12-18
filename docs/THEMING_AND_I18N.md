<!-- well-document · audit scorecard: G1:5 G2:5 G3:5 G4:5 G5:5 G6:5 · STATUS: PASS -->

[← Back to Documentation Index](README.md) · [Root Repository](../README.md)

# Theming and Internationalization Specification

This document details the theme management architecture, CSS custom variants, zero-FOUC bootstrap sequence, and multilingual dictionary implementation in WhoDisGit.

---

## Table of Contents

- [Theme Architecture](#theme-architecture)
  - [Color Roles](#color-roles)
  - [Zero-FOUC Bootstrap Sequence](#zero-fouc-bootstrap-sequence)
  - [Native Color-Scheme Synchronization](#native-color-scheme-synchronization)
  - [Scrollbars](#scrollbars)
- [Internationalization (i18n)](#internationalization-i18n)
  - [Supported Locales](#supported-locales)
  - [Type-Safe Translation Schema](#type-safe-translation-schema)
  - [Adding a New Language](#adding-a-new-language)

---

## Theme Architecture

### Color Roles

`src/index.css` defines each color twice: under `:root` for light and under `:root.dark` for dark. `@theme inline` turns them into classes such as `bg-surface`, `text-muted` and `border-line`. One class therefore works in both themes, and `dark:` is needed only for rare exceptions.

Tailwind's own palette is removed. `src/theme.test.ts` fails on raw palette classes and on color pairs below WCAG 2.2 AA. See the [Design system](design/DESIGN_SYSTEM.md).

### Zero-FOUC Bootstrap Sequence

`index.html` loads `public/theme-init.js` in the document head. It applies the saved theme, or the system preference, before the first paint. It is a separate file because the Content Security Policy forbids inline scripts. Its storage key and fallback must match `loadThemeChoice()` in `src/storage/preferences.ts`.

### Native Color-Scheme Synchronization

`usePreferences` toggles the `.dark` class on the root element and updates `<meta name="color-scheme">` and `<meta name="theme-color">`, so that native controls, scrollbars and the browser bar match. Dark or light is saved only when the user chooses it. The system option removes the saved choice, and the page then follows the system, also while it is open.

### Scrollbars

`scrollbar-color` uses the `--line-strong` and `--canvas` roles. Browsers without this property show their own scrollbars.

---

## Internationalization (i18n)

### Supported Locales

WhoDisGit provides 100% dictionary coverage across 5 languages:

| Locale Code | Language | Native Name |
| :--- | :--- | :--- |
| `tr` | Turkish | Türkçe |
| `en` | English | English |
| `es` | Spanish | Español |
| `de` | German | Deutsch |
| `fr` | French | Français |

### Type-Safe Translation Schema

Dictionaries are defined in `src/i18n/translations.ts`. TypeScript validates all dictionaries against a shared interface to eliminate missing key errors at compile time:

```typescript
export type Language = 'tr' | 'en' | 'es' | 'de' | 'fr';

export interface TranslationSchema {
  heroSubtitle: string;
  settingsTitle: string;
  settingsDesc: string;
  themeSection: string;
  themeDark: string;
  themeLight: string;
  themeSystem: string;
  languageSection: string;
  closeBtn: string;
  // ... comprehensive string keys
}

export const translations: Record<Language, TranslationSchema> = {
  tr: { /* ... */ },
  en: { /* ... */ },
  es: { /* ... */ },
  de: { /* ... */ },
  fr: { /* ... */ }
};
```

### Adding a New Language

1. Update the `Language` union type in `src/i18n/translations.ts`, and the `LANGUAGES` list in `src/storage/preferences.ts`:
   ```typescript
   export type Language = 'tr' | 'en' | 'es' | 'de' | 'fr' | 'it';
   ```

2. Add the complete translation map in `src/i18n/translations.ts`:
   ```typescript
   export const translations: Record<Language, TranslationSchema> = {
     // ... existing languages
     it: {
       heroTitleSuffix: 'Git',
       heroSubtitle: 'Rilevatore di non-follower GitHub e dashboard analitica...',
       // ... implement all keys defined in TranslationSchema
     }
   };
   ```

3. Register the option in `src/features/settings/SettingsModal.tsx`:
   ```typescript
   { code: 'it' as const, native: 'Italiano' }
   ```

4. Verify compile-time type safety:
   ```bash
   npm run type-check
   ```

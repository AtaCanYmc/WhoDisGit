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

`src/i18n/translations.ts` has the `TranslationSchema` interface, and each language is a file in `src/i18n/locales/`. A missing text is a type error.

```typescript
import type { TranslationSchema } from '../translations';

const en: TranslationSchema = {
  settingsTitle: 'Settings',
  // ... every key of the schema
};

export default en;
```

### Loading

The app loads only the language that it shows, in two parts:

- **Start texts** (`TranslationSchema`, `locales/{language}.ts`): the start page, the settings and everything around a result. Turkish is the default and part of the first file. The others are files of about 4 KB each.
- **Texts of results** (`WorkspaceSchema`, `locales/workspace-{language}.ts`): about 3 KB for every language, loaded with the first result. Components that appear only in a result take `t: WorkspaceTexts`, which has both parts.

A text that is needed outside of a result belongs to the start texts. The type check finds a wrong choice.

- `main.tsx` calls `loadTexts` for the saved language before the first render, so the page never changes its language while it starts. If that fails, the page is in Turkish and the saved choice stays.
- A language that is chosen in the settings is shown and saved when its file has arrived. If that fails, the current language stays and a message says so.
- After the first result, a new language loads both parts before it is shown.
- Components get their texts as `t`. Tests that need several languages import `translations` from `src/test/translations.ts`, which the app must not use.

### Adding a New Language

1. Add the code to the `Language` type and a loader to `LOADERS` and `WORKSPACE_LOADERS` in `src/i18n/translations.ts`, and the code to `LANGUAGES` in `src/storage/preferences.ts`.

2. Add `src/i18n/locales/it.ts` with every key of `TranslationSchema`, `src/i18n/locales/workspace-it.ts` with every key of `WorkspaceSchema`, and the language to `src/test/translations.ts`.

3. Add the code to both patterns for languages in `scripts/check-size.mjs`, and the name to `LANGUAGES` in `src/features/settings/SettingsModal.tsx`:
   ```typescript
   { value: 'it', label: 'Italiano' }
   ```

4. Verify compile-time type safety:
   ```bash
   npm run type-check
   ```

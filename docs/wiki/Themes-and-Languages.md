# Themes and Languages

WhoDisGit ships two Spectral Atlas themes and five interface languages. Settings opens as a dialog over the current screen so changing a preference never loses the view, analysis or filters behind it.

![Start page in the dark Observatory theme](assets/home-dark.webp)

## Themes

| Choice | Name | Appearance |
| :--- | :--- | :--- |
| Dark | Observatory | Carbon and bronze surfaces, parchment text, copper and patina data marks |
| Light | Atlas | Warm paper, deep ink, vermilion and ocean ink data marks |
| System | Follows the operating system | Default when no explicit choice is stored |

Theme behavior:

- The choice is saved only when the user picks Dark or Light. Choosing System removes the saved key, so the page keeps following the operating system even while open and after a later "Delete all local data".
- `public/theme-init.js` runs in the document head before React paints, applying the saved or system theme to avoid a flash of the wrong theme. It is a separate file because the Content Security Policy forbids inline scripts.
- `usePreferences` toggles the `.dark` class on the root element and updates the `color-scheme` and `theme-color` meta tags so native controls, scrollbars and browser bars match.
- Theme changes have no transition; only one palette is rendered.
- Components use semantic roles such as `bg-surface`, `text-muted`, `border-line` and `text-small`, not raw Tailwind palette classes. `@theme inline` maps roles to classes and removes Tailwind's built-in colors, text sizes, radii and shadows.
- Contrast pairs are checked in CI by `src/theme.test.ts` against WCAG 2.2 AA on canvas, surface and raised surfaces.

Read [Observatory and Atlas](Observatory-and-Atlas.md) and [Typography and Color](Typography-and-Color.md) for the full palette values and reasoning.

## Languages

The interface is fully translated in:

| Code | Native name | Default |
| :--- | :--- | :--- |
| `tr` | Türkçe | Yes |
| `en` | English | |
| `es` | Español | |
| `de` | Deutsch | |
| `fr` | Français | |

Every user-facing string is in a typed file per language in `src/i18n/locales/`. The app loads only the language that it shows; Turkish is part of the first file. Texts that appear only in a result are in `workspace-{language}.ts` and load with it. TypeScript requires each locale to implement the full `TranslationSchema`, including functions for counts, dates and messages with placeholders. Tests verify strings are nonempty, placeholder interpolation works and distinct error titles are defined across locales.

- The default language is Turkish when nothing is stored or the stored value is invalid.
- Choosing a language saves `whodisgit_lang` and sets `document.documentElement.lang`, which also selects Turkish, Spanish, German and French headline size rules.
- Numbers, dates and counts use `Intl` APIs for the active locale.
- Page title and description are translated for the document, while the static Open Graph and social preview image stays in English because one static page cannot vary by language. This is an accepted tradeoff in decision 17.
- The interface deliberately avoids uppercase labels, which also avoids the Turkish dotted and dotless i casing problem.
- Copy was written for all five locales; review by native speakers is still an open task in the design roadmap U2.

## Changing preferences

Open **Settings** from the start page or the workspace header. Theme and language controls apply immediately. Closing the dialog returns to the same place. Local data controls in the same dialog cover snapshot export, import and deletion; see [Privacy and Local Data](Privacy-and-Local-Data.md).

![Settings dialog in the dark theme over the start page with theme choices, five languages and local data buttons](assets/settings-dark.webp)

## Accessibility and preferences

- Large text rules adjust hero sizes per language so longer German, French, Turkish and Spanish headlines fit narrow screens.
- Focus styles use a 2-pixel outline in text color with 3-pixel offset.
- `prefers-contrast: more` raises muted text to text color and stronger lines.
- Forced colors modes replace palette values with system colors; shapes distinguish relations when colored strokes are replaced.
- Forced colors behavior was tested in Chromium emulation, not in a real Windows contrast theme. See [Accessibility](Accessibility.md).

## Adding a language

Details are in the repository document `docs/THEMING_AND_I18N.md`. The places to update are:

1. `src/i18n/translations.ts`: add the code to the `Language` union and a loader to `LOADERS` and `WORKSPACE_LOADERS`. Add the texts as two files in `src/i18n/locales/`, and the language to `src/test/translations.ts`.
2. `src/storage/preferences.ts`: add the code to the `LANGUAGES` list used by `loadLanguage`.
3. `src/features/settings/SettingsModal.tsx`: add the option and native label to its `LANGUAGES` list. Add the code to both language patterns in `scripts/check-size.mjs`.
4. `src/i18n/translations.test.ts` and browser tests cover new strings and layout; run `npm run ci`.

The `Language` type is re-exported through `src/types/github.ts`.

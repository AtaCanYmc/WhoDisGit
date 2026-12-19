# Typography and Color

WhoDisGit uses one variable type family with a width axis, one monospace companion and a small set of semantic color roles. Values come from `src/index.css`, with rationale in [docs/design/DESIGN_SYSTEM.md](https://github.com/AtaCanYmc/WhoDisGit/blob/main/docs/design/DESIGN_SYSTEM.md) and [docs/design/BRAND_GUIDELINES.md](https://github.com/AtaCanYmc/WhoDisGit/blob/main/docs/design/BRAND_GUIDELINES.md).

## Typefaces

| Family | Weights and widths | Use | License |
| :--- | :--- | :--- | :--- |
| Archivo | 400 to 700, width 75 to 125 percent | Everything except usernames and code | SIL OFL 1.1 |
| Geist Mono | 100 to 900 | Usernames and code | SIL OFL 1.1 |
| Archivo Fallback | Arial or Liberation Sans with 98.4 percent size adjustment | Prevents layout shift while fonts load | System font fallback |

Both webfonts are self-hosted and subset to include Turkish letters and the `>=` glyph. Files weigh 84 KB total in production: Archivo 72 KB and Geist Mono 12 KB. License files `OFL-Archivo.txt` and `OFL-Geist-Mono.txt` live next to the fonts in `src/assets/fonts`.

Archivo was chosen because it was the only tested family with widths from narrow to wide, allowing hierarchy with one family. Space Grotesk, Geist, Sora and Manrope looked familiar from developer tools; Instrument Serif lacks tabular figures; several alternatives lacked wide styles; IBM Plex Mono matched Geist Mono but was not variable in the tested package.

## Type scale and rank

Width carries rank the way lettering does on maps: wide for titles, normal for reading, narrow for dense data.

| Role | Size | Line height | Notes |
| :--- | :--- | :--- | :--- |
| Hero | `clamp(3.25rem, 1rem + 9.4vw, 11rem)`, overridden per language | 0.86 to 0.88 | Landing headline; smaller clamps for Turkish, Spanish, German and French |
| Display | `clamp(2.5rem, 1.2rem + 5.6vw, 7rem)` | 0.94 | Large display text |
| Title | `clamp(1.75rem, 1.3rem + 1.9vw, 3.25rem)` | 1.04 | Page and profile titles |
| Heading | 22 px | 1.2 | Section headings |
| Body | 17 px | 1.5 | Reading text |
| Small | 15 px | 1.5 | Controls and secondary text |
| Note | 13 px | 1.45 | Captions and fine print |

Rules:

- Nothing in the app is smaller than 13 pixels.
- Numbers use `tabular-nums` through `type-data`, which also narrows width to 84 percent.
- Titles use `type-wide` or `type-headline` at 118 percent width.
- No uppercase labels, which also avoids Turkish i and İ casing problems.
- Long headlines have per-language clamps so 13-letter words in German and French fit.

## Color roles

| Role | Light Atlas | Dark Observatory | Meaning |
| :--- | :--- | :--- | :--- |
| `canvas` | `#F0E9D9` | `#151210` | Page background |
| `surface` | `#F8F3E8` | `#231E1A` | Panels |
| `raised` | `#E2D9C6` | `#302923` | Raised surfaces |
| `ink` | `#222D36` | `#EDE3D5` | Text and mutual marks |
| `muted` | `#575C57` | `#A99D92` | Secondary text |
| `line` | `#CDC3B0` | `#3B322B` | Dividers |
| `line-strong` | `#7C715B` | `#857668` | Strong borders |
| `accent` | `#9E3B25` | `#E89B73` | Accent text |
| `accent-fill` | `#A8412A` | `#E89B73` | Filled action |
| `on-accent` | `#F8F3E8` | `#151210` | Text on action |
| `good` | `#3B6631` | `#8FBF7F` | Positive status |
| `warn` | `#7A5600` | `#E3B65B` | Warning |
| `bad` | `#A32A2A` | `#F0877A` | Error |
| `rel-in` | `#2E606A` | `#79B8AD` | Follows you |
| `rel-out` | `#BD4C32` | `#E89B73` | You follow |
| `measure` | `#7C715B` | `#B3A18E` | Repository bars |

The app's `src/theme.test.ts` checks color pairs against WCAG 2.2 AA on canvas, surface and raised surfaces, and fails if feature code uses raw Tailwind palette classes or hex colors. The components use role classes such as `text-ink`, `text-muted`, `bg-surface` and `border-line`, so both themes work without duplicated component rules.

## Color semantics

- Copper and vermilion identify the main action and accounts you follow.
- Patina and ocean ink identify accounts that follow you.
- Repository bars stay neutral because copper already has a meaning.
- Status colors always come with words or icons, never as the sole carrier of meaning.
- Relation marks use shape as well as color: ring, solid dot and dash. This keeps the figure readable without color vision and in forced colors modes.

## Accessibility details

- Target: WCAG 2.2 AA.
- Focus ring: 2-pixel outline in text color, 3-pixel offset.
- `prefers-contrast: more` raises muted text to ink and lines to strong line.
- Forced colors maps data colors to system colors; active states use `Highlight` and `HighlightText`.
- Text over the figure uses a canvas-colored halo stroke so labels stay readable over marks. Curved rim labels use the text color, which matters because axe cannot judge text inside SVG.

## Related pages

[Design System](Design-System.md) | [Observatory and Atlas](Observatory-and-Atlas.md) | [Brand Identity](Brand-Identity.md) | [Accessibility](Accessibility.md) | [Themes and Languages](Themes-and-Languages.md)

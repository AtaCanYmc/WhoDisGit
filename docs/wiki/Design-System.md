# Design System

Status: in the app since version 1.3.0 (U1 through U4). `src/index.css` is the source for every value the app uses. Canonical repository document: [docs/design/DESIGN_SYSTEM.md](https://github.com/AtaCanYmc/WhoDisGit/blob/main/docs/design/DESIGN_SYSTEM.md).

## Tokens and theme roles

The app defines theme values in `src/index.css`, maps semantic roles in `@theme inline`, and styles components with those roles only. Tailwind's built-in color palette, text sizes, radii and shadows are removed, so raw palette classes and hex values outside `src/index.css` are rejected by `src/theme.test.ts`.

| Layer | Example | Rule |
| :--- | :--- | :--- |
| Theme values | `--canvas`, `--ink` | Defined for `:root` and `:root.dark` |
| Roles | `bg-surface`, `text-muted`, `text-small`, `border-line` | Mapped from tokens via `@theme inline` |
| Components | Button, field, dialog, table rules | Use roles only; `dark:` is rare |

Roles include canvas, surface, raised, ink, muted, line, line-strong, accent, accent-fill, on-accent, good, warn, bad, rel-in, rel-out and measure. `rel-in` and `rel-out` are data colors for marks, not body text colors.

See [Observatory and Atlas](Observatory-and-Atlas.md) and [Typography and Color](Typography-and-Color.md) for values and contrast decisions.

## Typography

- **Archivo** for everything except code and logins. Variable weights 400 to 700 and widths 75 to 125 percent. Width carries rank: 118 percent for titles, 100 percent for reading, 84 percent for dense data.
- **Geist Mono** for usernames and code.
- **Archivo Fallback** is Arial or Liberation Sans with size adjustment 98.4 percent to match metrics and prevent layout shift while fonts load.
- Fonts are self-hosted in `src/assets/fonts/` with SIL OFL 1.1 license files. Total shipped size is 84 KB.
- No uppercase labels are used, which also avoids the Turkish i and İ casing problem. Numbers use `tabular-nums`.

Type roles:

| Role | Size | Line height |
| :--- | :--- | :--- |
| Hero | `clamp(3.25rem, 1rem + 9.4vw, 11rem)` with per-language overrides | 0.86 to 0.88 |
| Display | `clamp(2.5rem, 1.2rem + 5.6vw, 7rem)` | 0.94 |
| Title | `clamp(1.75rem, 1.3rem + 1.9vw, 3.25rem)` | 1.04 |
| Heading | 22 px | 1.2 |
| Body | 17 px | 1.5 |
| Small | 15 px | 1.5 |
| Note | 13 px | 1.45 |

Nothing is smaller than 13 pixels except optional grid letters in design prototypes. The app does not include the prototype grid.

Utility classes in `src/index.css`:

- `type-wide`: 118 percent width, tight spacing for titles.
- `type-headline`: 118 percent width, weight 600, balanced wrapping.
- `type-data`: 84 percent width, tabular numbers.
- `type-halo`: canvas-colored text stroke for labels crossing the figure.

## Space, shape and layers

- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 72 and 120 pixels. Implemented with Tailwind spacing utilities.
- Main controls are 48 pixels high; secondary controls are 40 pixels; list rows have at least 40 pixels.
- Corners are 2 pixels. Avatars keep GitHub's circular shape. There are no shadows; surfaces and lines separate content.
- Breakpoints follow content needs: 700 pixels for tables and the `wide` breakpoint at 1100 pixels for side-by-side layouts. The app also adapts the hero size for Turkish, Spanish, German and French.
- Focus outline is 2 pixels in text color with 3 pixels offset.
- Stacking order is page, sticky header, popover, dialog. Dialogs use the native top layer.

## Components

Reusable components live in `src/shared/components`:

| Component family | Purpose |
| :--- | :--- |
| Button, icon button | Primary, secondary, quiet and danger actions; icon-only actions with spoken labels |
| Field, search field, select | Form controls with labels |
| Choice list | Single choice list, also used for tabs |
| Dialog | Native dialog with focus and close handling |
| Notice | Info, warning and error panels, including alerts |
| Progress bar | Determinate loading progress |
| Empty state | Clear explanation plus optional action |
| Export buttons | CSV, JSON, Markdown and NDJSON triggers |
| Brand symbol | Conjunction logo mark |
| Conjunction figure | Figure marks, glyphs and labels |

Components include default, hover, focus, pressed, selected, disabled, loading and error states where they apply. Native `dialog`, `popover` and `select` are preferred over custom implementations.

Not planned: a command palette (about five destinations) and Storybook (the foundations prototype and browser tests cover states). See decisions 10 and 18 in `docs/design/DECISIONS.md`.

## Integration details

1. `@theme inline` maps roles to classes such as `bg-surface`, `text-muted` and `text-small`. Tailwind's own color and size scales are reset with `--color-*: initial`, `--text-*: initial`, `--radius-*: initial` and `--shadow-*: initial`.
2. Roles change with `.dark` on the root element, so components rarely need `dark:` overrides. A custom `dark` variant is still defined for exceptions.
3. The Content Security Policy allows fonts only from the site itself and blocks inline style markup. Dynamic inline styles are set through React or the DOM, not through a `style` attribute written directly in static HTML.
4. Without a saved theme choice the page follows the system preference and updates live while open.
5. In forced colors mode fills disappear; selected buttons and progress bars use system colors, and mark shape distinguishes relations.

## Testing and evidence

- `src/theme.test.ts` checks contrast pairs for WCAG 2.2 AA and rejects raw palette classes and hex values.
- Browser tests run axe across views, themes and screen sizes.
- Evidence images and prototypes live in the repository under `docs/design/evidence/` and `docs/design/prototypes/`. Prototypes are isolated design files and not part of the app; do not present them as implemented features.

## Related pages

[Spectral Atlas](Spectral-Atlas.md) | [Brand Identity](Brand-Identity.md) | [Observatory and Atlas](Observatory-and-Atlas.md) | [Typography and Color](Typography-and-Color.md) | [Accessibility](Accessibility.md)

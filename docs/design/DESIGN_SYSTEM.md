[← Back to Documentation Index](../README.md) · [Design roadmap](../../DESIGN_ROADMAP.md)

# Design System

Status: in the app since U1. `src/index.css` is the source for every value the app uses. `prototypes/tokens.css` also holds values for later milestones, such as relation and data colors. Copy them when a screen needs them.

## Typography

| Role | Choice |
| :--- | :--- |
| Everything | Archivo, weights 400 to 700, widths 75% to 125% |
| Usernames and code | Geist Mono |

Width carries rank, as lettering does on maps: 118% for titles, 100% for reading, 84% for dense data. Narrow figures also leave room for long German and Turkish labels.

All twelve families tested are under the SIL Open Font License and contain the Turkish letters. [Comparison](evidence/type-comparison.webp):

| Family | Result |
| :--- | :--- |
| Archivo | Chosen. The only candidate with widths from narrow to wide, which gives hierarchy with one family. |
| Space Grotesk, Geist, Sora, Manrope | Good, but familiar from many developer tools. |
| Instrument Serif | No tabular figures. Repeats a common look with warm paper. |
| Familjen, Schibsted, Hanken, Instrument Sans | Good alternatives. No wide style. |
| IBM Plex Mono | Equal to Geist Mono, but not variable in the tested package. |

The app's files weigh 84 KB: Archivo 72 KB, with Turkish letters and `≥`, and Geist Mono 12 KB. `tools/subset-fonts.py` builds them from the original files. An Arial fallback with matching metrics prevents layout shift.

| Style | Size | Line height |
| :--- | :--- | :--- |
| Hero | `clamp(3.25rem, 1rem + 9.4vw, 11rem)` | 0.86 |
| Display | `clamp(2.5rem, 1.2rem + 5.6vw, 7rem)` | 0.94 |
| Title | `clamp(1.75rem, 1.3rem + 1.9vw, 3.25rem)` | 1.04 |
| Heading | 22 px | 1.2 |
| Body | 17 px | 1.5 |
| Small | 15 px | 1.5 |
| Note | 13 px | 1.45 |

Nothing is smaller than 13 px except grid letters on the map (11 px), which repeat information from the index. Numbers use `tabular-nums`. No uppercase labels, which also avoids the Turkish i and İ problem.

## Color

In the app, the relation roles are `rel-in`, `rel-out` and `ink`, and `measure` is for repository numbers. They are for marks, not text.

Layers: theme values, then roles such as `--text` or `--rel-in`, then component rules. Components use roles only.

Values changed from the brief, and why:

| Role | Brief | Proposal | Reason |
| :--- | :--- | :--- | :--- |
| Light accent, as text | `#BD4C32` | `#9E3B25` | 4.09 on paper, 4.5 needed |
| Light accent, as button | `#BD4C32` | `#A8412A` | 4.47 with light text |
| Light secondary | `#356D78` | `#2E606A` | 4.15 on Sandstone |
| Light muted text | `#6C706B` | `#575C57` | 4.17 on paper, 3.59 on Sandstone |
| Dark muted text | `#9D9187` | `#A99D92` | Passed at 4.66. Raised for small text. |
| Input borders | `#3B322B`, `#CDC3B0` | `#857668`, `#7C715B` | Below 1.6. Controls need 3. The brief's values stay for dividers. |

Vermilion `#BD4C32` stays for data marks, which need 3:1. All pairs pass WCAG 2.2 AA on all three surfaces. `src/theme.test.ts` checks the app's colors in CI and rejects raw palette classes. Check the prototype values with:

```bash
node docs/design/tools/contrast.mjs
```

Color rules:

- Copper and vermilion: the main action, and accounts you follow.
- Patina and ocean ink: accounts that follow you.
- Good, warning, bad and info are separate and always come with words.
- Repository bars are neutral, because copper already has a meaning.

## Space, shape and layers

- Spacing: 4, 8, 12, 16, 24, 32, 48, 72, 120 px. Main controls are 48 px high, secondary ones 40 px. List rows have at least 40 px.
- Corners: 2 px. Avatars keep GitHub's shape. No shadows. Surfaces and lines separate content.
- Breakpoints follow content: 700 px for tables, 1100 px for side-by-side layouts.
- Focus: 2 px outline in text color, 3 px offset.
- Stacking: page, sticky header, popover, dialog. Dialogs use the native top layer.

## Components

In `src/shared/components`: button, icon button, field styles, search field, select, choice list (also for tabs), dialog, notice (also for errors), progress bar, empty state, section, export buttons and brand symbol.

Menu, tooltip, table, skeleton and legend are built with the first screen that needs them.

Each needs default, hover, focus, pressed, selected, disabled, loading and error states where they apply. Drawers, popovers and toasts are added when a screen needs one. Use native `dialog`, `popover` and `select` before writing code for them.

- **Command palette:** not planned. The app has about five destinations.
- **Storybook:** not planned. `prototypes/foundations.html` shows the styles, and one test page can cover the states.

## Integration

1. `@theme inline` maps roles to classes such as `bg-surface`, `text-muted` and `text-small`. Tailwind's own colors, text sizes, corners and shadows are removed, so other classes have no effect.
2. Roles change with `.dark` on the root element, so components rarely need `dark:`.
3. `type-wide` is for titles, `type-data` for dense numbers.
4. The Content Security Policy allows fonts from the site only. It blocks `style` attributes written as markup, so set them through React or the DOM.
5. Without a saved choice the theme follows the system, also while the page is open.
6. Fills disappear in forced colors. Selected buttons and the progress bar use system colors there.

# Observatory and Atlas

Spectral Atlas has two themes with separate purposes. Observatory is the dark theme; Atlas is the light theme. They are not simple inversions of each other. Colors were chosen for each surface and checked for contrast.

![Start page in the dark Observatory theme](assets/home-dark.webp)

*Observatory: carbon and bronze surfaces with parchment text.*

![Start page in the light Atlas theme](assets/home-light.webp)

*Atlas: warm paper with deep ink and color chosen for paper.*

## Token values in the app

Values below match `src/index.css` after color adjustments for contrast.

| Role | Atlas (light) | Observatory (dark) | Used for |
| :--- | :--- | :--- | :--- |
| `canvas` | `#F0E9D9` | `#151210` | Page background |
| `surface` | `#F8F3E8` | `#231E1A` | Cards and panels |
| `raised` | `#E2D9C6` | `#302923` | Raised areas and avatar background |
| `ink` | `#222D36` | `#EDE3D5` | Primary text, solid mutual marks |
| `muted` | `#575C57` | `#A99D92` | Secondary text |
| `line` | `#CDC3B0` | `#3B322B` | Dividers |
| `line-strong` | `#7C715B` | `#857668` | Strong lines and input borders |
| `accent` | `#9E3B25` | `#E89B73` | Accent text and links |
| `accent-fill` | `#A8412A` | `#E89B73` | Main filled action |
| `on-accent` | `#F8F3E8` | `#151210` | Text on filled action |
| `good` | `#3B6631` | `#8FBF7F` | Success text and marks |
| `warn` | `#7A5600` | `#E3B65B` | Warning text |
| `bad` | `#A32A2A` | `#F0877A` | Error text |
| `rel-in` | `#2E606A` | `#79B8AD` | Accounts that follow you (patina or ocean ink) |
| `rel-out` | `#BD4C32` | `#E89B73` | Accounts you follow (vermilion or copper) |
| `measure` | `#7C715B` | `#B3A18E` | Neutral repository bar |

Theme selection also updates the native `color-scheme` and `theme-color` meta values so control chrome matches the page.

## Why the values differ from the early brief

The first proposal had several colors that failed WCAG 2.2 AA contrast on one of the three surfaces. Adjustments:

| Role | Brief | App | Reason |
| :--- | :--- | :--- | :--- |
| Light accent as text | `#BD4C32` | `#9E3B25` | 4.09 on paper, 4.5 needed |
| Light accent as button | `#BD4C32` | `#A8412A` | 4.47 with light text |
| Light secondary | `#356D78` | `#2E606A` | 4.15 on Sandstone |
| Light muted text | `#6C706B` | `#575C57` | 4.17 on paper, 3.59 on Sandstone |
| Dark muted text | `#9D9187` | `#A99D92` | Passed at 4.66, raised for small text |
| Input borders | `#3B322B`, `#CDC3B0` | `#857668`, `#7C715B` | Below 1.6; controls need 3 |

Vermilion `#BD4C32` stays for data marks, which need 3:1 rather than text contrast. `src/theme.test.ts` checks all app color pairs on canvas, surface and raised surfaces and fails on raw palette classes.

## Meaning of color

Color is semantic, not decorative:

- Copper and vermilion mean the main action and accounts you follow.
- Patina and ocean ink mean accounts that follow you.
- Good, warning, bad and info colors always appear with words, never as the only signal.
- Repository bars are neutral `measure` because copper and patina already carry follow-direction meaning.
- Relation marks also differ in shape, so color is not the only encoding.

## Chart palettes for later work

`docs/design/DATA_VISUALIZATION.md` defines palettes for charts that later milestones may add. They are not all shipped in the app yet:

| Purpose | Dark | Light |
| :--- | :--- | :--- |
| Categories, fixed order | `#D9804F #2FA593 #BC962C #5C8FE0 #CF6488` | `#B0452D #00866F #9A7110 #3A66B8 #B84477` |
| Sequence, low to high | `#4A3A30 #7A533E #AE724F #E89B73 #F6CDB2` | `#E7CDBC #DCA487 #CC7552 #A8412A #6E2616` |
| Diverging | Patina, line-strong, copper | Ocean ink, line-strong, vermilion |

Neighboring category colors were checked for protan, deutan and tritan vision and for 3:1 contrast on the surface. A sixth category becomes "Other". The diverging set is a rule without a tested ramp because nothing uses it yet.

## System preferences

- `prefers-color-scheme` decides the theme when the choice is System, including live changes while the page is open.
- `prefers-contrast: more` sets muted text to ink color and lines to the strong line color.
- `forced-colors` maps key tokens to system colors and uses shape to keep relations distinct. Tested in Chromium emulation only.
- Reduced motion skips the conjunction comparison animation. See [Motion and Interaction](Motion-and-Interaction.md).

## Related pages

[Spectral Atlas](Spectral-Atlas.md) | [Typography and Color](Typography-and-Color.md) | [Design System](Design-System.md) | [Themes and Languages](Themes-and-Languages.md) | [Accessibility](Accessibility.md)

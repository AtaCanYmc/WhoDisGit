# Brand Identity

Status: approved and implemented in version 1.3.0. Canonical source: [docs/design/BRAND_GUIDELINES.md](https://github.com/AtaCanYmc/WhoDisGit/blob/main/docs/design/BRAND_GUIDELINES.md). The current social banner is `public/social.png` and is used on the [Home](Home.md) page.

## Symbol

The symbol is the **Conjunction**: two outlined orbits of different sizes whose shared part is solid. It reads at 16 pixels, works in a single color and is built like the product figure. It has fixed proportions and never displays real data.

The discs must differ in size and stay outlined, which keeps the mark distinct from logos made of two equal filled circles. A trademark search has not been done and is still needed before launch. This is tracked as an open item in the design roadmap.

Rejected options:

| Option | Why rejected |
| :--- | :--- |
| Open orbit | An orbit shaped like a question mark reads as a help button |
| Limb | A graduated rim disappears at 16 pixels and looks like a loading spinner |

## Wordmark

**WhoDisGit** is set in Archivo at weight 600, width 118 percent, spacing -0.02em, one weight and one color.

Rejected wordmark options:

- `who.dis.git_` reads as a web address and an underscore as a cursor, and does not match how people search.
- `who dis git` changes the established spelling.

Lockups:

| Form | Use |
| :--- | :--- |
| Primary | Symbol and wordmark together |
| Compact | Wordmark alone |
| Standalone | Symbol only, for favicon, app icons and avatar |

Rules:

- Clear space is half the symbol height on every side.
- Minimum symbol size is 16 pixels; minimum full lockup is 88 pixels.
- Below 360 pixels wide, the header uses the wordmark alone.
- Color is text color on canvas, or reversed. Never put copper on one disc and patina on the other, because those colors encode follow direction.
- Use the GitHub mark only for links that lead to GitHub.

## Supporting elements

- **Motif:** the conjunction figure, whole or cropped. Use demo data and label it as demo data.
- **Open Graph image:** cropped figure, wordmark and one sentence at 1200 by 630 pixels. Only one static image is practical, so it uses the dark Observatory palette and English copy.
- **Icons:** `lucide-react` at 1.75 stroke for actions without a clear word. The three relation marks are the only custom icons.
- **Illustration:** only drawn from data or labelled demo data. No decorative stars, planets or particles.
- **Motion identity:** two bodies move into conjunction when lists are compared. See [Motion and Interaction](Motion-and-Interaction.md).
- **GitHub identity:** the legacy `assets/banner.svg` in the repository is a pre-Spectral Atlas neon banner with stale technology and version text. It is not current brand material and is not used in this wiki.

## Voice

Plain sentences, active verbs, no slogans after the headline. Say what is known, since when, and what is missing.

| Use | Avoid |
| :--- | :--- |
| You follow only | Unfollowers |
| No longer follow you since 2 November | Unfollowed you since last scan |
| Not loaded, unknown | 0 |

The interface uses "You follow only" rather than "Unfollowers" because a non-reciprocal follow does not prove someone ever followed you. The word "unfollower" was kept only in search metadata where needed, not as a UI label.

## Social and preview images

The current Open Graph image is `public/social.png` at 1200 by 630 pixels. It shows the cropped conjunction figure, the WhoDisGit wordmark and a single line of English copy. Social networks read one static page, so social previews stay in English while the app itself defaults to Turkish. The repo's `docs/design/DECISIONS.md` records this as decision 17.

## Recognition and research

The design research in `docs/design/ART_DIRECTION.md` references award sites and other products as reference material. WhoDisGit has not received Awwwards or other design recognition. Milestone U8 in the design roadmap covers launch material and possible award entry drafts, but no submission has been made and no award claim should be made.

## Related pages

[Spectral Atlas](Spectral-Atlas.md) | [Design System](Design-System.md) | [Typography and Color](Typography-and-Color.md) | [Data Visualization](Data-Visualization.md)

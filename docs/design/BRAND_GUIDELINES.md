[← Back to Documentation Index](../README.md) · [Design roadmap](../../DESIGN_ROADMAP.md)

# Brand Guidelines

Status: approved. The symbol is in the app since U1 (`BrandSymbol.tsx`, `public/*.svg`). Rendered in [foundations](evidence/foundations.webp).

## Symbol

| Option | Verdict |
| :--- | :--- |
| **Conjunction** | Recommended. Two orbits, the shared part solid. Readable at 16 px, in one color, and built like the product figure. |
| Open orbit | Rejected. An orbit shaped as a question mark reads as a help button. |
| Limb | Rejected. The graduated rim disappears at 16 px and resembles a loading spinner. |

The symbol has fixed proportions and never shows real data. The discs must differ in size and stay outlined, which keeps the mark away from logos made of two equal filled circles. A trademark search has not been done and is needed before launch.

## Wordmark

| Option | Verdict |
| :--- | :--- |
| **WhoDisGit** | Recommended. Archivo 600, width 118%, spacing -0.02em. One weight and one color. |
| `who.dis.git_` | Rejected. It reads as a web address, the underscore as a cursor, and nobody searches with dots. |
| who dis git | Rejected. It changes the established spelling. |

- **Primary:** symbol and wordmark. **Compact:** wordmark alone. **Standalone:** symbol, for the favicon, app icon and avatar.
- **Clear space:** half the height of the symbol on each side. Minimum 16 px for the symbol, 88 px for the full lockup. Below 360 px the header shows the wordmark alone.
- **Color:** text color on canvas, or reversed. Never copper on one disc and patina on the other, because those colors mean follow direction.
- Keep the GitHub mark only for links that lead to GitHub.

## Supporting elements

- **Motif:** the conjunction figure, whole or cropped. Use demo data and say so.
- **Open Graph image:** cropped figure, wordmark and one sentence, at 1200 by 630 px. One image per theme is not possible, so use Observatory.
- **Icons:** lucide-react stays, at 1.75 stroke, only for actions without a clear word. The three relation marks are the only custom icons.
- **Illustration:** only drawn from data or labeled demo data. No decorative stars, planets or particles.
- **Motion identity:** two bodies move into conjunction. See [Motion](MOTION_SPEC.md).

## Files

| Use | File |
| :--- | :--- |
| Browser tab and app icons | `public/` (SVG, and PNG where systems need it) |
| Symbol in code | `src/shared/components/BrandSymbol.tsx` |
| Preview for links | `public/social.png` |
| README banner | `assets/landing-dark.webp`, `assets/landing-light.webp` |
| Launch images with alternative texts | [Launch media](../launch/MEDIA.md) |

Do not redraw the symbol, stretch it, recolor single discs or put it on a photo. Do not add a trademark sign. Show only the demo profile, never a real account.

## Voice

Plain sentences, active verbs, no slogans after the headline. Say what is known, since when, and what is missing.

| Use | Avoid |
| :--- | :--- |
| You follow only | Unfollowers |
| No longer follow you since 2 November | Unfollowed you since last scan |
| Not loaded, unknown | 0 |

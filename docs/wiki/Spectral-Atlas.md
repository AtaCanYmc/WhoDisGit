# Spectral Atlas

Spectral Atlas is the visual identity and design system introduced in version 1.3.0. It gives WhoDisGit one organizing idea: every profile has its own conjunction, and that figure carries the product from the logo to the main workspace tool. Everything around it stays quiet.

The name covers three related things:

- The **conjunction figure** as data visualization, symbol, hero and loading sequence.
- Two themes with distinct purposes: **Observatory** for dark, **Atlas** for light.
- A system of tokens, type, components, motion and accessibility rules implemented in `src/index.css` and documented in `docs/design/`.

![WhoDisGit start page in the dark Observatory theme](assets/home-dark.webp)

## One idea, many places

| Place | How the figure appears |
| :--- | :--- |
| Logo | Two orbits, shared part solid, readable at 16 px in one color |
| Start page | A large conjunction figure built from labelled demo data beside the username field |
| Loading | Two empty rings take real sizes, then marks fill per page of accounts |
| Result | Discs slide together once; marks for the same account meet and become solid |
| Network view | Interactive figure with selection, crosshairs, preview bar, zoom and pan |
| Social image | Cropped figure, wordmark and one sentence at 1200 by 630 pixels |

## Two worlds

**Observatory** uses carbon and bronze surfaces with parchment type, copper for accounts you follow and patina for accounts that follow you. **Atlas** uses warm paper, deep ink, vermilion and ocean ink. Atlas colors are chosen for paper rather than inverted from dark values, and every pair is checked for WCAG 2.2 AA contrast.

A known risk is that warm paper with a terracotta accent is common in generated design, especially with a serif headline. Spectral Atlas keeps the warmth and avoids that effect with a wide grotesque, 2-pixel corners and color that belongs to data.

## What is shipped

Version 1.3.0 contains design roadmap milestones U0 through U4:

| Milestone | Status | What shipped |
| :--- | :--- | :--- |
| U0 Discovery and art direction | Approved 2026-12-19 | Audit, research, explorations, tokens, brand and measurements |
| U1 Brand and design system | Approved 2026-12-19 | Tokens, fonts, symbol, icons, components, both themes and system theme |
| U2 Landing page | Approved 2026-12-19 | Start page, demo profile, metadata and social image |
| U3 Workspace | Approved 2026-12-19 | App shell, addressable views, account browser, repositories, profile and settings |
| U4 Developer Constellation | Approved 2026-12-19 | Production figure, selection, preview, zoom, pan and comparison sequence |

U5 Motion and interaction is approved but not part of 1.3.0. U6 Mobile and browsers is ready for review, with checks on real phones open. U7 Production hardening and U8 Launch preparation are not started. The authoritative milestone state lives in [DESIGN_ROADMAP.md](https://github.com/AtaCanYmc/WhoDisGit/blob/main/DESIGN_ROADMAP.md); this wiki summarizes it and does not maintain a parallel plan.

Open items from the design work:

- A trademark search for the symbol before launch.
- Native-speaker review of copy in five languages.
- Measurement on a real mid-range phone; current performance evidence comes from desktop and slowed-CPU emulation.
- Testing on real phones, in Safari itself and with screen readers.
- Lighthouse SEO is 92 instead of the 95 acceptance target because the CSP blocks Lighthouse's own `robots.txt` check; search engines are not affected.

One repository status line is out of date: `docs/design/ART_DIRECTION.md` still says the direction is a proposal awaiting approval, while `DESIGN_ROADMAP.md` records U0 as approved on 2026-12-19 and the implementation is in the app. The roadmap and shipped code are authoritative.

## Design principles

1. **One mark, one account.** Disc area, overlap and marks all carry real counts.
2. **Unknown is not zero.** Missing or partial data is shown as unavailable, dashed or labelled unknown.
3. **Shape repeats color.** Relations use different mark shapes as well as different colors.
4. **Quiet frame, dense data.** Wide titles, narrow tabular numbers and neutral repository bars keep color meaningful.
5. **Nothing moves while idle.** Motion explains a change; reduced motion shows the final state.
6. **The list is not a fallback.** The account index beside the figure is the accessible version of the same information.

## Explore the identity

- [Brand Identity](Brand-Identity.md)
- [Design System](Design-System.md)
- [Observatory and Atlas](Observatory-and-Atlas.md)
- [Typography and Color](Typography-and-Color.md)
- [Data Visualization](Data-Visualization.md)
- [Conjunction Visualization](Conjunction-Visualization.md)
- [Motion and Interaction](Motion-and-Interaction.md)
- [Accessibility](Accessibility.md)

Canonical repository documents: [Brand guidelines](https://github.com/AtaCanYmc/WhoDisGit/blob/main/docs/design/BRAND_GUIDELINES.md), [Design system](https://github.com/AtaCanYmc/WhoDisGit/blob/main/docs/design/DESIGN_SYSTEM.md), [Art direction](https://github.com/AtaCanYmc/WhoDisGit/blob/main/docs/design/ART_DIRECTION.md), [Design decisions](https://github.com/AtaCanYmc/WhoDisGit/blob/main/docs/design/DECISIONS.md), [Design roadmap](https://github.com/AtaCanYmc/WhoDisGit/blob/main/DESIGN_ROADMAP.md).

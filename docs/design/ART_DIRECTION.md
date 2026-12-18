[← Back to Documentation Index](../README.md) · [Design roadmap](../../DESIGN_ROADMAP.md)

# Art Direction: Spectral Atlas

Status: proposal, awaiting approval. The prototypes are isolated files in `prototypes/` and are not part of the app.

## The idea

Every profile has its own conjunction. One disc holds the accounts that follow you, the other the accounts you follow. Where they overlap, the follow goes both ways. Disc and overlap areas match the counts, so each profile produces its own silhouette: [figure range](evidence/figure-range.webp).

This figure is the signature of the product. It is the logo, the hero, the loading sequence and the main tool of the workspace. Everything around it stays quiet.

## Two worlds

- **Observatory** (dark): carbon and bronze, parchment type, copper and patina.
- **Atlas** (light): warm paper, deep ink, vermilion and ocean ink. Its colors are chosen for paper, not inverted.

The requested palette has a risk. Warm paper with a terracotta accent is a common look in generated design, especially with a high-contrast serif. The proposal keeps the palette and avoids that look with a wide grotesque, square corners, and color that belongs to data.

## Explorations

| | A. [Observatory Editorial](evidence/exploration-a.webp) | B. [Scientific Instrument](evidence/exploration-b.webp) | C. [Living Cartography](evidence/exploration-c.webp) |
| :--- | :--- | :--- | :--- |
| Strength | Memorable at first sight. Large type and a cropped figure. | Dense and calm. Figures read quickly. | Every account has an address. Most playful. |
| Weakness | Little room for data. Copy collides with the marks. | Looks like a good dashboard, not a discovery. The scale around the dial measures nothing. | Labels crowd the map. The box covers it on phones. |
| Best use | Landing page | Workspace | Network view |

**Recommendation:** one system that takes the scale of A for the landing page, the order of B for the workspace, and the reference grid of C for the network. The degree scale of B is dropped because it carries no information.

## Recommended compositions

Landing page ([dark](evidence/landing-dark.webp), [light](evidence/landing-light.webp), [phone](evidence/landing-mobile.webp)):

1. Headline, username field and the figure, all in the first screen.
2. "A follow has a direction": three relations, selectable on the map.
3. Repositories ranked by stars.
4. How comparison works, with its limits.
5. Facts about data, tokens and exports.
6. A second chance to start.

Workspace ([dark](evidence/workspace-dark.webp), [light](evidence/workspace-light.webp), [phone](evidence/workspace-mobile.webp)): profile and data status, then the map with its index of accounts, changes since the baseline, and repositories. Selecting an account draws crosshairs to its grid cell: [selected](evidence/workspace-selected.webp).

The workspace prototype does not yet show the contribution chart, gists, primary language, profile links, export formats, repository filters or settings. They belong to U3.

## Research

Pages opened on 2026-12-19. "Learned" is an interpretation of what the first screen showed.

| Source | Learned |
| :--- | :--- |
| [Awwwards evaluation](https://www.awwwards.com/about-evaluation/) | Design 40%, usability 30%, creativity 20%, content 10%. Honorable Mention from a jury score of 6.5. |
| [Awwwards sites of the day](https://www.awwwards.com/websites/sites_of_the_day/), [CSS Design Awards](https://www.cssdesignawards.com/), [SiteInspire](https://www.siteinspire.com/), [Godly](https://godly.website/), [Minimal Gallery](https://minimal.gallery/) | Entries are judged as thumbnails first. One strong shape must survive at small size. |
| [Linear](https://linear.app/), [Vercel](https://vercel.com/), [Raycast](https://www.raycast.com/) | Tight grotesque headlines from 44 to 64 px. Strong, but now shared by many developer tools. |
| [Stripe](https://stripe.com/) | One graphic owns the first screen and the text stays plain. |
| [Resend](https://resend.com/) | A serif at 96 px separates it from its field. The typeface can carry identity. |
| [Instrument](https://www.instrument.com/), [Ordinary Folk](https://www.ordinaryfolk.co/), [Locomotive](https://locomotive.ca/en) | Type at poster size works as image. |
| [Lusion](https://lusion.co/) | Canvas scenes impress but open on a loader. We need instant use. |
| [Cellarius plates, Utrecht](https://webspace.science.uu.nl/~gent0113/cellarius/cellarius_plates.htm), [Harmonia Macrocosmica](https://en.wikipedia.org/wiki/Harmonia_Macrocosmica), [Linda Hall Library](https://www.lindahall.org/about/news/scientist-of-the-day/andreas-cellarius/) | Text follows the orbit it names. Circles carry the argument, the frame carries the locator. |
| [Persian astrolabe](https://commons.wikimedia.org/wiki/File:Persian_astrolabe.jpg) | Off-center circles inside one rim. Precision from thin double lines. |
| [Verdigris](https://commons.wikimedia.org/wiki/File:Verdigris.JPG), [Malachite](https://commons.wikimedia.org/wiki/Category:Malachite) | Patina against copper is the natural pair. |
| [Müller-Brockmann](https://en.wikipedia.org/wiki/Josef_M%C3%BCller-Brockmann), [Wayfinding](https://en.wikipedia.org/wiki/Wayfinding) | Read for background. Grid discipline and consistent signs. |

Not accessible: the MoMA page returned a bot check, and Active Theory did not support the test browser. Interaction and motion on the reference sites were not studied, only their first screens.

| Dimension | Principle taken | Use here |
| :--- | :--- | :--- |
| Typography | Width and weight rank map labels | One family with a width axis |
| Color | Copper against patina | Direction of a follow |
| Composition | One dominant shape | Cropped figure |
| Motion | Bodies move into conjunction | Comparison of two lists |
| Interaction | Map index and grid reference | Index of accounts |
| Density | Quiet page, dense tables | Landing page and workspace |
| Scientific illustration | Lettering on orbits | Counts on the disc rims |
| Data visualization | One mark, one thing | One mark per account |
| Mobile | Figure first, then list | Own crop and tilt |
| Recognition | Shape before logo | The figure is the logo |

## Evaluation

These are opinions of the author, based on the linked captures. A jury or users have not seen the work.

| Dimension | Now | Proposal | Reason |
| :--- | ---: | ---: | :--- |
| Art direction | 3 | 8.5 | One idea runs through everything. Sections 3 to 5 of the landing page are still conventional. |
| Distinctiveness | 2 | 9 | The figure is recognizable without the logo. |
| Typography | 4 | 8 | Clear rank and good Turkish. Small text at 1920 px needs tuning. |
| Composition | 4 | 8 | Strong first screens, quieter below. |
| Usability | 6 | 7.5 | Clearer terms and an index, but not tested with users. |
| Data visualization | 4 | 8.5 | Exact areas, shape and color, full list next to it. |
| Mobile | 5 | 7.5 | Own composition. Tested only in an emulated browser. |
| Motion | 2 | 7 | One meaningful sequence. Judged from stills. |

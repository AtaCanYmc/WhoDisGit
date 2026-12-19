[← Back to Documentation Index](../README.md) · [Design roadmap](../../DESIGN_ROADMAP.md)

# Spectral Identity Card

Proposal for milestone U9. Nothing here is built into the app. The owner chooses a composition first.

The card is an image that sums up one GitHub profile: the conjunction figure, the name, and the public numbers the user selects. It is made in the browser and saved as a file.

## Compositions

All three use real figure geometry and a fictional profile. Each image shows both themes, the three formats, and one card with an incomplete list.

| | Plate | Eclipse | Bearing |
| :--- | :--- | :--- | :--- |
| Image | [u9-plate](evidence/u9-plate.webp) | [u9-eclipse](evidence/u9-eclipse.webp) | [u9-bearing](evidence/u9-bearing.webp) |
| Idea | A map sheet: figure in a frame, data in the margin | The figure is larger than the card, as on the start page, and the name crosses it | An annotated figure: a line leads from each relation to its number |
| Strength | Calm, room for seven or more rows | The strongest poster, and closest to the start page | Explains itself without a legend, also at preview size |
| Weakness | Looks most like a common statistics card | Cuts off marks, so areas cannot be compared. Two lists that were not compared look like a mistake. | Room for three extra numbers at most. The lines cover a few marks, and the first version should lead them between marks where it can. |
| Incomplete data | Clear | Poor | Clear: no lines, and "Unknown" instead of numbers |

**Recommendation: Bearing.** It is the only one where the figure carries the numbers, so the picture cannot be mistaken for decoration. Lines never cross, because relations and numbers have the same order from left to right.

To draw them again: `node docs/design/tools/card-prototype.mjs <folder>`. The script is removed when the card is built.

## Content

| Part | Default | Can be switched off |
| :--- | :--- | :--- |
| Figure, WhoDisGit name, date of the data | On | No. The date says how old the numbers are. |
| Notice about incomplete lists | On when needed | No |
| Display name, username | On | Each, but not both |
| Three relation counts | On | Together. The figure then has no numbers. |
| Repositories, stars, year of joining | On | Each |
| Avatar | Off | Yes |

Rules:

- No score, rank, level or comparison with other people.
- No names of other accounts. Counts only.
- Labels are neutral, because other people read the card: "Followers only", "Both ways", "Followed only" instead of "You follow only".
- A count that an incomplete list cannot prove is "Unknown". Lower bounds of repository totals keep their `≥`.
- With incomplete lists the discs stay apart, as in the app.
- With the demo profile, the card says that the profile is fictional.

## Privacy

- The dialog shows the exact image before it is saved, and lists what it contains.
- Nothing is uploaded, and no link or tracking image is added. The file has no data beyond what is visible.
- The card code receives a list of allowed values, not the analysis. The token is never part of it, and a test checks the exported text.
- The choice of visible parts is not stored in the first version.
- Analyses of other people are possible in the app. The card repeats public counts only, and the dialog asks users to respect that.

## Export

Measured on 2026-12-19 with the production build and its Content Security Policy, Playwright 1.66 on an Apple M5 Pro. The card was drawn as SVG, loaded as an image, put on a canvas and saved at 2,400 by 1,260 px.

| | Chromium | WebKit | Firefox |
| :--- | ---: | ---: | ---: |
| First PNG | 31 ms | 38 ms | 22 ms |
| PNG size | 524 KB | 498 KB | 451 KB |
| Right fonts in the first image | Yes | Yes | Yes |
| Reading the font file with `fetch` | Blocked | Blocked | Blocked |

These are desktop engines, not phones. Safari on a real iPhone must be checked for canvas size, fonts and the save dialog.

| Question | Finding | Plan |
| :--- | :--- | :--- |
| Library | Not needed. SVG, canvas and `toBlob` are part of the browser. | No dependency |
| Fonts | An SVG used as an image cannot use the fonts of the page. They must be inside the file. The policy blocks reading them from the site. | The fonts go into a chunk of their own, loaded when the user saves. The policy stays as it is. |
| SVG file | 18 KB without fonts, 130 KB with them | With fonts, so it looks the same everywhere. Licenses allow embedding (OFL 1.1). |
| Avatar | `avatars.githubusercontent.com` currently answers with `access-control-allow-origin: *`, and the policy allows its images. A canvas could read a stand-in avatar in all engines. | Load with `crossorigin="anonymous"` only when the user switches it on. If that fails, the card shows the first letter, and the export still works. |
| Names outside the font | Archivo has Latin letters only | The system font fills in. In an SVG file it depends on the computer that opens it, so PNG is the default. |

Not tested: an avatar server without the header, because the test tool adds it to its own answers.

## Bundle impact

| Part | Now | Estimate after U9 | Limit |
| :--- | ---: | ---: | ---: |
| First JavaScript | 94.2 KB | 96 to 98 KB, for texts in five languages and one button | 105 KB |
| Results | 10.3 KB | 10.5 KB | 15 KB |
| Card, loaded when opened | 0 | 7 to 10 KB | 12 KB, new |
| Card fonts, loaded when saving | 0 | 85 KB | 90 KB, new |

Basis: the drawing code of all three prototypes is 3.4 KB minified and gzipped, and the fonts as text are 72.6 and 12.3 KB. The texts and the dialog are guesses.

## Plan

1. `src/shared/export/card.ts`: builds the SVG text from a plain list of values. No React. It uses `domain/conjunction.ts`, so the figure is the same as in the app.
2. `src/shared/export/cardImage.ts`: SVG to PNG, and loading of fonts and avatar.
3. `src/features/card/CardDialog.tsx`: preview, choices and saving. Loaded on demand from a button in the profile heading.
4. Texts in five languages, including the text summary.
5. Tests, size limits, documents. Remove the prototype.

## Acceptance criteria

| Area | Measured by |
| :--- | :--- |
| Correct | Disc and overlap areas in the exported SVG match the counts within 1%. Numbers equal those of the Network view for the demo, a large and an incomplete profile. |
| Honest | No unknown value appears as a number. The notice cannot be switched off. |
| Private | Saving sends no request except the app's own files, and the avatar only after the user switched it on. No token or other login in the file. |
| Formats | 1,200 by 630, 1,080 by 1,080 and 1,080 by 1,350 px, PNG at double size and SVG, in both themes and five languages, with no text cut off or overlapping, for names of 1 to 39 letters |
| Accessible | The dialog works with the keyboard and passes axe. The text summary has every visible value and can be copied. Text contrast is at least 4.5. |
| Compatible | Export works in Chromium, WebKit and Firefox in CI, and by hand on an iPhone and an Android phone |
| Fast | Limits above hold. First PNG under 1 s with CPU slowed six times. Lighthouse limits unchanged. |
| Understood | The targets of the usability test below |

## Usability test

Not done yet. Five people who use GitHub and do not know WhoDisGit, 15 minutes each, on their own device. Tasks 1 to 4 work with the current release, task 5 needs the card. Only the demo profile or the person's own account is used. Notes have no names, and nothing is recorded without consent.

| Task | Ask | Success | Target |
| ---: | :--- | :--- | :--- |
| 1 | Look at the start page for 10 seconds. What is this for? | Names followers or relations on GitHub | 4 of 5 |
| 2 | Find out who does not follow you back. | Starts an analysis without help | 5 of 5, under 60 s |
| 3 | What do the two circles and the middle mean? | Explains all three parts | 4 of 5 |
| 4 | Find one account that only you follow, and show it in the figure. | Reaches it | 4 of 5, under 60 s |
| 5 | Save a card without your star count. | Saves the right file | 4 of 5, under 90 s |

Also ask after task 3: "Does this tell you who unfollowed you?" The right answer is no. If two people or more say yes, the wording must change before the launch.

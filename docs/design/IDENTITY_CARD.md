[← Back to Documentation Index](../README.md) · [Design roadmap](../../DESIGN_ROADMAP.md)

# Spectral Identity Card

An image that sums up one GitHub profile: the conjunction figure, the name, and the public numbers the user selects. It is made in the browser and saved as a file. "Create card" in the profile heading opens it.

The owner chose the composition "Bearing" on 2026-12-19. [Cards from the app](evidence/u9-cards.webp) with ordinary and difficult data, [the dialog](evidence/u9-dialog.webp).

## Compositions

These were the three proposals. All use real figure geometry and a fictional profile. Each image shows both themes, the three formats, and one card with an incomplete list.

| | Plate | Eclipse | Bearing |
| :--- | :--- | :--- | :--- |
| Image | [u9-plate](evidence/u9-plate.webp) | [u9-eclipse](evidence/u9-eclipse.webp) | [u9-bearing](evidence/u9-bearing.webp) |
| Idea | A map sheet: figure in a frame, data in the margin | The figure is larger than the card, as on the start page, and the name crosses it | An annotated figure: a line leads from each relation to its number |
| Strength | Calm, room for seven or more rows | The strongest poster, and closest to the start page | Explains itself without a legend, also at preview size |
| Weakness | Looks most like a common statistics card | Cuts off marks, so areas cannot be compared. Two lists that were not compared look like a mistake. | Room for three extra numbers at most. The lines cover a few marks. |
| Incomplete data | Clear | Poor | Clear: no lines, and "Unknown" instead of numbers |

**Chosen: Bearing.** It is the only one where the figure carries the numbers, so the picture cannot be mistaken for decoration. Lines never cross, because relations and numbers have the same order from left to right.

The script that drew the proposals was removed when the card was built. It is in the Git history, in commit `53ebe8f`.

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
- Every username is shown in full. Display names are cut when they need more than three lines.
- Above 10,000 accounts one mark stands for several, as in the app. The card does not claim that a mark is one account.

## Privacy

- The dialog shows the card before it is saved, from the same drawing code, and lists what it contains.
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

This was measured with the prototype. The app takes 131 ms for the first PNG with the CPU slowed six times, and 289 ms for a profile with 14,000 followers. These are desktop engines, not phones. Safari on a real iPhone must be checked for canvas size, fonts and the save dialog.

| Question | Solution |
| :--- | :--- |
| Library | None. SVG, canvas and `toBlob` are part of the browser. |
| Fonts | An image cannot use the fonts of the page, and the policy blocks reading them from the site. They are in a file of their own, loaded when the user saves. The policy did not change. |
| SVG file | Carries the fonts, so it looks the same everywhere. Licenses allow embedding (OFL 1.1). |
| Avatar | Loaded once more with `crossorigin="anonymous"` when the user switches it on. If that fails, the card shows the first letter and the dialog says so. GitHub currently allows it. |
| Names outside the font | Archivo has Latin letters only. The system font fills in. In an SVG file it depends on the computer that opens it, so PNG comes first. |

## Code

| File | Task |
| :--- | :--- |
| `src/features/card/cardContent.ts` | Picks the allowed values from the analysis and puts them into words |
| `src/shared/export/card.ts` | Draws them as SVG text, and writes the text summary. No React. |
| `src/shared/export/cardImage.ts`, `cardFonts.ts` | PNG, avatar, fonts |
| `src/features/card/CardDialog.tsx` | Preview, choices, saving |

| Size, gzipped | Estimate | Built | Limit |
| :--- | ---: | ---: | ---: |
| First JavaScript | 96 to 98 KB | 96.3 KB | 105 KB |
| Card, loaded when opened | 7 to 10 KB | 6.8 KB | 12 KB |
| Card fonts, loaded when saving | 85 KB | 85.1 KB | 90 KB |

## Acceptance criteria

| Area | Measured by | Result |
| :--- | :--- | :--- |
| Correct | Disc and overlap areas in the SVG match the counts within 1% in all formats. Numbers equal those of the analysis. | Tested |
| Honest | No unknown value appears as a number. The notice cannot be switched off. | Tested |
| Private | Saving requests only the app's own files. No token or other login in the file. | Tested |
| Formats | Three formats, PNG at double size and SVG. No text overlaps or leaves the card, for seven names, five languages, complete and incomplete data, in every engine | Tested |
| Accessible | Keyboard, focus, axe in both themes, text summary that can be copied. Text contrast at least 4.5. | Tested. Not with a screen reader. |
| Compatible | Saving in Chromium, WebKit and Firefox. By hand on an iPhone and an Android phone. | Engines tested, phones open |
| Fast | First PNG under 1 s with the CPU slowed six times | 131 ms |
| Understood | The targets of the usability test | Open |

## Usability test

Not done yet. Five people who use GitHub and do not know WhoDisGit, 15 minutes each, on their own device. Tasks 1 to 4 work with release 1.4.0, task 5 needs the card. Only the demo profile or the person's own account is used. Notes have no names, and nothing is recorded without consent.

| Task | Ask | Success | Target |
| ---: | :--- | :--- | :--- |
| 1 | Look at the start page for 10 seconds. What is this for? | Names followers or relations on GitHub | 4 of 5 |
| 2 | Find out who does not follow you back. | Starts an analysis without help | 5 of 5, under 60 s |
| 3 | What do the two circles and the middle mean? | Explains all three parts | 4 of 5 |
| 4 | Find one account that only you follow, and show it in the figure. | Reaches it | 4 of 5, under 60 s |
| 5 | Save a card without your star count. | Saves the right file | 4 of 5, under 90 s |

Also ask after task 3: "Does this tell you who unfollowed you?" The right answer is no. If two people or more say yes, the wording must change before the launch.

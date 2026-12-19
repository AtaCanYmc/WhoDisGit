[← Back to Documentation Index](../README.md) · [Design roadmap](../../DESIGN_ROADMAP.md)

# Visual QA

## Method

Run the server in one terminal and the script in another.

```bash
npm run build && npx vite preview --port 4180 --strictPort
```

```bash
node docs/design/tools/capture-app.mjs /tmp/app
```

The script uses fictional data from `tools/demo-data.js`, contacts no network, and reports axe issues, overflow and small targets. Only selected images are stored in `evidence/`, as WebP.

`npm run test:visual` compares 30 screenshots with the main branch. Both versions are built and rendered on the same computer, so no reference images are stored. Differences are in `playwright-report/visual`. In CI the job "Visual changes" fails when the look changed, also when that was intended. Look at the report, then merge.

## Critique log for U0

| Round | Seen in the render | Change |
| :--- | :--- | :--- |
| 1 | Hero: the headline crossed the marks and was hard to read | Figure moved up. Headline has a halo in the background color, as map labels do. |
| 1 | Copper bars for stars looked like "you follow only" | Bars are neutral |
| 1 | Theme button under the marks | Layer order fixed |
| 1 | The "Stars" column appeared twice | One column with value and bar |
| 2 | German headline cut off at 390 px. The overflow check did not notice. | Smaller German headline with hyphenation. Check rewritten. |
| 2 | Transition: marks flew in all directions and discs left the frame | Each mark takes the nearest free place, and discs fit the frame |
| 2 | Transition showed mutuals before the comparison | Marks change only when they meet |
| 2 | Incomplete data used the "follows you only" mark for unknown relations | New neutral mark, heading "Followers, relation unknown" |
| 3 | "user-name." hyphenated in English at 1024 px | Hyphenation only for German. Layout stacks below 1100 px. |
| 3 | Empty profile produced invalid coordinates. Tiny discs had broken labels. | Guarded, and labels left out below 36 px radius |
| 3 | Vermilion label on the light surface had a contrast of 4.47 | Curved labels use the text color |

## Critique log for U1

| Seen in the render | Change |
| :--- | :--- |
| Usernames cut off after ten letters | Profile link became an icon with a label |
| At 320 px in German, the wordmark ran under the settings button. The overflow check did not notice. | Symbol hidden below 360 px |
| The token link pushed its field out of line with the username field | Link moved below the field |
| The delete button was not red | Own button variant |
| Double line at the end of lists | One line |

## Critique log for U2

| Seen in the render | Change |
| :--- | :--- |
| Stars as filled discs were heavy and said nothing new | One dot per star, so the area follows from the count |
| The form cut a corner off the figure from 1440 px | The figure ends above the form |
| Forced colors: the headline outline turned black and solid marks disappeared | System colors for the figure and the outline |
| Social image: pieces of marks between the letters | Figure moved up |
| Hero content was outside the landmarks (axe `region`) | Header and main content separated |

With the token options open, or with recent searches, the form is taller and covers part of the figure on wide screens. This is accepted.

## Critique log for U3

| Seen in the render | Change |
| :--- | :--- |
| The tabs broke into two lines on phones | Smaller type and even spacing. At 320 px in German they still need two lines. |
| The biography pushed the content down in every view | Moved to the profile view |
| Two warnings stood above the name of the profile | They follow the tabs |
| "The incomplete lists need 3 requests, but GitHub allowed only 3 more" | The message compares all lists with the remaining requests |
| The search hint in the repository view was cut off | Shorter text |
| Loading and error pages had no heading (axe) | The username is the heading |
| Forced colors underlined every tab, and the mark in the selected group was hard to see | System colors for both |
| Fast Tab presses left the list (found by a test, not seen) | The neighbors of the focused row stay in the document |

## Critique log for U4

| Seen in the render | Change |
| :--- | :--- |
| Half of the figure was below the first screen on a laptop | Height limited to 42 rem |
| "1 followers" | The labels name the list, then the number |
| A disc with seven accounts had no room for a curved label | Straight label beside it |
| The figure showed only one relation in color at the start, because its group was selected | All relations show until someone chooses a group |

## Critique log for U5

| Seen | Change |
| :--- | :--- |
| In the page fade, two headlines were readable on top of each other | The page changes at once, and only the username field and the name of the app move |
| Links did not react during the page fade (found with real presses) | Same change. A browser test presses a point in the middle of the transition. |
| The traveling "Start Analysis" button covered text and showed its label twice | It stays in place |
| The progress bar started near 70%, then fell back to 40% (found in the recording) | The number of pages is known before the first report |
| Lists without enough quota looked as if they were loading | They are left out of the progress |
| The loading figure jumped when a line of text was added or removed | Room for three lines |
| Zooming jumped, so the place was easy to lose | The view moves there |
| "Show in figure" could mark an account outside of a zoomed figure | The view moves to it |
| Errors had no next step | "Retry Now" for errors that can pass |
| "failed to respond (HTTP 200)" | The status is shown only if it is an error |

## Critique log for U6

| Seen | Change |
| :--- | :--- |
| On a phone on its side, the first screen showed only a part of the figure: no headline, no field | Headline and form on the left, figure on the right |
| In the network view on its side, the figure was 150 px high with much empty space around it | The explanation moves beside the figure |
| The header took two of the few lines on a phone on its side | One line |
| Repository filters were thin, rounded system controls in Safari | Own look with the same height as the other fields |
| iPhones zoom into the page when a field with text below 16 px gets focus | 16 px on touch screens |
| On an iPhone on its side, the cropped figure ended at the safe area with a hard edge (seen in Safari) | The page reaches under the camera, its content does not |
| On an iPhone on its side, the name of the selected account was cut off (seen in Safari) | The whole name, with the buttons below it |
| After dragging the zoomed figure with a finger, the next tap was ignored (found by reading the code) | Every touch starts fresh, tested. A second finger no longer moves the view. |
| In Firefox at 150% scaling, the selected group had a line on its side, made by a shadow | A border |
| The Turkish tab "Ağ" was 19 px wide | Larger target, same look |
| Repository names were 19 px high targets on phones | 40 px |
| "1 stars", "1 forks", "1 of 1 repositories" | The label comes first, then the number |
| The reset time in errors used the language of the browser, not of the app | Language of the app |
| "Member since" could show the wrong month, depending on the time zone | UTC, like the other dates |

## Critique log for U7

| Seen | Change |
| :--- | :--- |
| With 1,200 accounts the desktop page was about 67,000 px long, and the footer was out of reach (owner) | The list has its own scroll area of nine and a half rows. The page is about 1,600 px long. |
| Moving the border of the list shifted phones by 1 px (found by the new comparison) | Corrected |
| With text at 200%, the start page squeezed the form into a narrow column and put the logo on the figure | The wide layout depends on the text size |

## Critique log for the final polish

[Before and after](evidence/final-polish.webp).

| Seen | Change |
| :--- | :--- |
| The name of a chosen account covered a disc label | The name takes the first free place beside its mark. Crosshairs lie under the labels. Tested for every mark of the demo. |
| Same accounts in both lists: one outline hid the other | Both colors take turns on the shared outline. The areas do not change. |
| At 1,920 px, text looked small next to the headline | Text grows by 12.5% from 1,920 px and by 25% from 2,560 px. The headline keeps its size. |
| Open options and recent searches covered the figure | The figure becomes smaller and moves beside the form |
| A name of 39 letters broke into two lines in the recent searches | One line, shortened. The tooltip and the spoken name are complete. |
| Figure labels ignored the text size of the browser | They follow it |

## Open points

- On phones the field comes after the figure. At 390 by 844 px it is still in the first screen. At 320 by 720 px the analyze button is too.
- With open options at 1,280 by 720 px, the form is taller than the screen, so the page scrolls.

## Not verified

Safari ran in the simulator of an iPhone 17 Pro, in Turkish and the light theme, for the start page and the demo: safe areas, keyboard, tap, zoom, drag and both orientations. Real devices and motion at full speed on slow phones were not checked.

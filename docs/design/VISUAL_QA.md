[← Back to Documentation Index](../README.md) · [Design roadmap](../../DESIGN_ROADMAP.md)

# Visual QA

## Method

Run the server in one terminal and the first script in another. The prototypes need no server.

```bash
npm run build && npx vite preview --port 4180 --strictPort
```

```bash
node docs/design/tools/capture-app.mjs /tmp/app
node docs/design/tools/capture-prototypes.mjs /tmp/prototypes
```

Both scripts use fictional data from `prototypes/data.js`, contact no network, and report axe issues, overflow and small targets. The prototype script measures text directly, because clipped text does not change the scroll width. Only selected images are stored in `evidence/`, as WebP.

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

## Open points

- At 1920 px, body text and bar labels look small next to the headline.
- Landing sections 3 to 5 are clear but less distinctive than the first two.
- On phones the field comes after the figure. At 390 by 844 px it is still in the first screen. Smaller phones need a check.
- The selected label can cover the curved "following" label.
- C, "Living Cartography", keeps its crowded labels, because it is a rejected layout.

## Not verified

Safari and Firefox: the browser builds on the test computer did not match the installed Playwright version. Real devices, motion at full speed on slow phones, and the prototypes in Spanish and French were not checked either.

# Motion and Interaction

Status: the conjunction comparison is in the app since version 1.3.0 (U4). The rest of this page describes design roadmap U5, which is ready for review and not yet part of a release. Canonical source: [docs/design/MOTION_SPEC.md](https://github.com/AtaCanYmc/WhoDisGit/blob/main/docs/design/MOTION_SPEC.md).

Guiding rule: motion explains a change or answers an action. Nothing moves while the page is idle. No interaction waits for an animation before showing usable data.

## Timing tokens

| Token | Duration | Use |
| :--- | ---: | :--- |
| `--feedback` | 100 ms | Press, hover, fade of a traveling part |
| `--standard` | 220 ms | Highlight a relation, open a dialog, progress, zoom |
| `--view` | 400 ms | Parts that move between start page and workspace |
| `--signature` | 900 ms | Comparison of two lists |

Curve: `cubic-bezier(.16, .84, .3, 1)`. The comparison uses `cubic-bezier(.65, 0, .2, 1)`. Neither overshoots. The tokens are in `src/index.css`, and reduced motion sets all of them to zero. `src/theme.test.ts` fails when a component sets its own duration.

## From identity to atlas

The shipped comparison ties each step to actual data progress:

| Step | Data available | What shows |
| :--- | :--- | :--- |
| 1 | Username submitted | Two empty rings. The primary button becomes Cancel |
| 2 | Profile loaded | Rings take real sizes. Totals appear. Discs stand apart because overlap is unknown |
| 3 | List pages loading | Marks fill each disc per page of 100. This is the progress display, with text beside it |
| 4 | Both lists complete | Discs slide together. Marks for the same account meet and become solid |
| 5 | Result | Index and filters work as soon as data exists, including during step 4 |

The account name appears with the result rather than step 2. The comparison runs once per analysis object, not again after visiting another view. During the slide the figure scales to keep the composition in frame.

## Cases

| Case | Behavior |
| :--- | :--- |
| Cancel | Marks stop, the page returns to the form, and focus is in the username field |
| Error | The error message replaces the figure. Errors that can pass offer another try |
| Incomplete list | Discs stay apart, the missing side has a dashed rim, relations read unknown |
| New search | Running animation is cancelled together with its request |
| Reduced motion | Final state appears at once; progress stays as text |
| No mutual follows | No slide; `startApart` returns null |
| Already compared | Animation does not replay for the same analysis |

`prefers-reduced-motion: reduce` is checked before setting the comparison state, and the figure renders in its final layout. Browser tests cover reduced motion and interrupted animations.

## Other motion rules

- Highlighting a relation fades the other marks; crosshairs on selection appear at once without animation.
- Theme changes have no transition, because fading an entire page looks like a fault.
- The username field and the name of the app travel between start page and workspace with the View Transitions API. The rest of the page changes at once, because browsers ignore presses on parts of a transition.
- Zoom buttons, a press and "Show in figure" move the view in 220 ms. Quick presses add up, and dragging stops the movement.
- Views change at once.
- Page scroll is never taken over for zoom. Zoom controls appear only when marks are crowded and panning uses drag or press after zoom.
- Scroll-linked effects are not planned.

## Technique and dependencies

The implementation uses CSS keyframes and transitions, View Transitions as an enhancement (`src/shared/motion.ts`), and one short script for the zoom. No animation library is bundled.

The design performance budget considered and rejected Motion, GSAP, D3, Sigma.js and Three.js for current needs. See [Performance](Performance.md) and decisions 9 and 22 to 29 in `docs/design/DECISIONS.md`.

## Dropped

U5 confirmed that there is no command palette: the app has four views, one search field and one settings button. A fade of the whole page and a transition from the loading figure to the result were tried and removed. See decisions 26 to 29 in `docs/design/DECISIONS.md`.

## Related pages

[Conjunction Visualization](Conjunction-Visualization.md) | [Design Roadmap](Design-Roadmap.md) | [Accessibility](Accessibility.md) | [Performance](Performance.md)

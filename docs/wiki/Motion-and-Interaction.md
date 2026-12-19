# Motion and Interaction

Status: the conjunction comparison is in the app since version 1.3.0 (U4). The wider motion plan belongs to design roadmap U5, which has not started. Canonical source: [docs/design/MOTION_SPEC.md](https://github.com/AtaCanYmc/WhoDisGit/blob/main/docs/design/MOTION_SPEC.md).

Guiding rule: motion explains a change or answers an action. Nothing moves while the page is idle. No interaction waits for an animation before showing usable data.

## Timing tokens

| Token | Duration | Use |
| :--- | ---: | :--- |
| `--feedback` | 100 ms | Press and hover feedback |
| `--micro` | 140 ms | Toggle and focus transitions |
| `--standard` | 220 ms | Highlight a relation, open a menu |
| `--view` | 400 ms | Change of view |
| `--signature` | 900 ms | Comparison of two lists |

Curve for the figure comparison: `cubic-bezier(0.65, 0, 0.2, 1)` in the shipped CSS, with no overshoot. The motion document describes the intended curve as `cubic-bezier(.16, .84, .3, 1)`; the shipped values are in `src/index.css` and should be treated as current implementation. The tokens above include planned values for U5 and should not be read as a complete implementation. Current shipped motion is primarily the 900 ms conjunction sequence, CSS transitions for relation fading (`duration-200`), and the short transition utility usage around controls.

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
| Cancel | Marks stop and the page returns to the form |
| Error | The error message replaces the figure |
| Incomplete list | Discs stay apart, the missing side has a dashed rim, relations read unknown |
| New search | Running animation is cancelled together with its request |
| Reduced motion | Final state appears at once; progress stays as text |
| No mutual follows | No slide; `startApart` returns null |
| Already compared | Animation does not replay for the same analysis |

`prefers-reduced-motion: reduce` is checked before setting the comparison state, and the figure renders in its final layout. Browser tests cover reduced motion and interrupted animations.

## Other motion rules

- Highlighting a relation fades the other marks; crosshairs on selection appear at once without animation.
- Theme changes have no transition, because fading an entire page looks like a fault.
- Page scroll is never taken over for zoom. Zoom controls appear only when marks are crowded and panning uses drag or press after zoom.
- Scroll-linked effects are not planned.

## Technique and dependencies

The implementation uses CSS keyframes and transitions plus about 900 ms of custom code. No animation library is bundled. View Transitions may be tried in U5 as an enhancement for the step from landing page to workspace, only if it does not delay interaction.

The design performance budget considered and rejected Motion, GSAP, D3, Sigma.js and Three.js for current needs. See [Performance](Performance.md) and decisions 9 and 22 to 25 in `docs/design/DECISIONS.md`.

## Planned, not shipped

U5 Motion and interaction is not started. Its scope from `DESIGN_ROADMAP.md` includes applying motion tokens across components, trying View Transitions, reviewing loading, error, empty and cancelled states, and confirming or dropping the command palette with usage reasons. None of those are claimed as implemented in 1.3.0.

## Related pages

[Conjunction Visualization](Conjunction-Visualization.md) | [Design Roadmap](Design-Roadmap.md) | [Accessibility](Accessibility.md) | [Performance](Performance.md)

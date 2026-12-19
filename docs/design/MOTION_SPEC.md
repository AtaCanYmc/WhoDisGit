[← Back to Documentation Index](../README.md) · [Design roadmap](../../DESIGN_ROADMAP.md)

# Motion

Status: in the app since U5. Motion explains a change or answers an action. Nothing moves while the page is idle, except the countdown of a rate limit.

| Token | Duration | Use |
| :--- | ---: | :--- |
| `--feedback` | 100 ms | Press, hover, fade of a traveling part |
| `--standard` | 220 ms | Highlight a relation, open a dialog, progress, zoom |
| `--view` | 400 ms | Parts that move between start page and workspace |
| `--signature` | 900 ms | Comparison of two lists |

Curve: `cubic-bezier(.16, .84, .3, 1)`, without overshoot. The comparison uses `cubic-bezier(.65, 0, .2, 1)`, because two discs that meet need a slow start and a slow end.

The tokens are in `src/index.css`. Links, buttons and Tailwind's `transition-*` classes use them by default, so components name no duration. Reduced motion sets all tokens to zero. `src/theme.test.ts` fails when a component sets its own duration. The zoom runs in a script and asks `prefersReducedMotion()` in `src/shared/motion.ts`.

## From identity to atlas

Each step is tied to real data. Nothing is delayed to finish an animation. [Stills](evidence/transition.webp).

| Step | Data available | What shows |
| :--- | :--- | :--- |
| 1 | Username sent | Two empty rings. The button becomes Cancel. |
| 2 | Profile | Rings take their real sizes. Name and totals appear. Discs stand apart, because the overlap is unknown. |
| 3 | List pages | Marks fill each disc per page of 100. This is the progress display, with text beside it. |
| 4 | Both lists complete | Discs slide together. Marks for the same account meet and become solid. |
| 5 | Result | The index and filters work as soon as the data exists, also during step 4. |

All steps are in the app, with [stills](evidence/u4-comparison.webp) and a [recording](evidence/u4-comparison.webm). The progress bar counts only pages that will be requested, and never goes back. The name appears with the result, not in step 2. The comparison runs once per analysis, not again after a visit to another view.

| Case | Behavior |
| :--- | :--- |
| Cancel | Marks stop, the page returns to the form, and focus is in the username field. |
| Error | The message replaces the figure. Errors that can pass offer another try. |
| Incomplete list | Discs stay apart, the missing one is dashed, and the relations read "Unknown". [Still](evidence/workspace-incomplete.webp) |
| New search | The running animation is cancelled with its request. |
| Reduced motion | The final state appears at once. Progress stays as text. |

## Other motion

- **Start page and workspace:** the username field and the name of the app travel to their new place with the View Transitions API. The rest of the page changes at once and works from the first frame. Only the traveling field ignores the pointer until it arrives. [Stills](evidence/u5-page-change.webp). Back and forward change at once, because browsers may have their own gesture animation. Without support for the API, so does everything else.
- **Zoom:** buttons, a press and "Show in figure" move the view in 220 ms. Quick presses add up, and dragging stops the movement.
- **Highlight:** the other relations fade. Crosshairs appear at once.
- **Views and themes:** no transition. Fading a whole page looks like a fault.
- **Scrolling:** no linked effects.

A [recording](evidence/u5-motion.webm) shows the main sequence.

## Technique

CSS for states and for the figure, View Transitions as an enhancement, and one short script for the zoom. No animation library. See [Performance budget](PERFORMANCE_BUDGET.md).

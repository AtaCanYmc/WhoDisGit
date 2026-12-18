[← Back to Documentation Index](../README.md) · [Design roadmap](../../DESIGN_ROADMAP.md)

# Motion

Status: the comparison below is in the app since U4. The rest is a proposal for U5. Motion explains a change or answers an action. Nothing moves while the page is idle.

| Token | Duration | Use |
| :--- | ---: | :--- |
| `--feedback` | 100 ms | Press, hover |
| `--micro` | 140 ms | Toggle, focus |
| `--standard` | 220 ms | Highlight a relation, open a menu |
| `--view` | 400 ms | Change of view |
| `--signature` | 900 ms | Comparison of two lists |

Curve: `cubic-bezier(.16, .84, .3, 1)`, without overshoot.

## From identity to atlas

Each step is tied to real data. Nothing is delayed to finish an animation. [Stills](evidence/transition.webp).

| Step | Data available | What shows |
| :--- | :--- | :--- |
| 1 | Username sent | Two empty rings. The button becomes Cancel. |
| 2 | Profile | Rings take their real sizes. Name and totals appear. Discs stand apart, because the overlap is unknown. |
| 3 | List pages | Marks fill each disc per page of 100. This is the progress display, with text beside it. |
| 4 | Both lists complete | Discs slide together. Marks for the same account meet and become solid. |
| 5 | Result | The index and filters work as soon as the data exists, also during step 4. |

All steps are in the app, with [stills](evidence/u4-comparison.webp) and a [recording](evidence/u4-comparison.webm). The name appears with the result, not in step 2. The comparison runs once per analysis, not again after a visit to another view.

| Case | Behavior |
| :--- | :--- |
| Cancel | Marks stop and the page returns to the form. |
| Error | The message replaces the figure. |
| Incomplete list | Discs stay apart, the missing one is dashed, and the relations read "Unknown". [Still](evidence/workspace-incomplete.webp) |
| New search | The running animation is cancelled with its request. |
| Reduced motion | The final state appears at once. Progress stays as text. |

## Other motion

Highlight by fading the other relations. Crosshairs appear at once. Theme changes have no transition, since fading a whole page looks like a fault. Scroll-linked effects are not planned.

## Technique

CSS for states and for the figure. View Transitions can be tried in U5 for the step from landing page to workspace, as an enhancement only. No animation library is needed so far. See [Performance budget](PERFORMANCE_BUDGET.md).

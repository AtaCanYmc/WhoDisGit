# Conjunction Visualization

The conjunction figure is the signature visualization of WhoDisGit. It draws followers and followed accounts as two overlapping discs. Disc areas match the counts, the overlap area matches mutual follows, and each mark stands for an account. The same figure is the product symbol, the landing hero and the main tool of the Network view.

The implementation lives in `src/domain/conjunction.ts` for geometry and `src/features/network/NetworkFigure.tsx` plus `src/shared/components/ConjunctionFigure.tsx` for rendering.

![Conjunction geometry diagram showing two overlapping discs, area labels, formulas and relation marks](assets/conjunction-geometry.svg)

*The geometry uses exact circle-circle lens areas. The diagram is illustrative; in the app the discs and lens are solved from real counts.*

## Visual meaning

| Element | Encoding |
| :--- | :--- |
| Left disc area | Number of accounts that follow you: fans plus mutuals |
| Right disc area | Number of accounts you follow: you-follow-only plus mutuals |
| Overlap lens area | Number of mutual follows |
| Hollow ring in patina | Follows you only (`fans`) |
| Solid dot in text ink | Both ways (`mutual`) |
| Dash in copper | You follow only (`following`) |
| Small gray dot | Relation unknown, used when discs stand apart |
| Position inside a region | **No meaning** |

There is no grid, no axis and no implied distance or similarity between accounts. Shape repeats color, so the relations remain distinguishable without color vision. The layout is deterministic for the same counts and frame, but positions are generated only to fit marks inside the correct region, not to encode data.

A non-reciprocal follow is not an unfollow history. "You follow only" means the account is in your following list and not in your followers list at capture time. It does not prove the account ever followed you back. Only a stored baseline can show a change between two dates, and even then the exact day is unknown. See [Snapshot and Changes](Snapshot-and-Changes.md).

## Geometry and math

Let:

- `F = fans + mutual`, the follower disc count.
- `G = following + mutual`, the following disc count.
- `a = sqrt(F / pi)` and `b = sqrt(G / pi)`, radii when one account has unit area.
- `d` be the distance between disc centers.
- `mutual` be the overlap count.

The disc and overlap areas are proportional to counts before any scaling. For two circles with radii `a` and `b` at distance `d`, the implementation computes:

```text
p = acos((d^2 + a^2 - b^2) / (2 * d * a))
q = acos((d^2 + b^2 - a^2) / (2 * d * b))
lensArea(a, b, d) = a^2 * (p - sin(2p) / 2) + b^2 * (q - sin(2q) / 2)
```

Boundary behavior:

- If `d >= a + b`, the circles do not overlap and the lens area is 0.
- If `d <= |a - b|`, the smaller circle lies fully inside the larger and the lens area is `pi * min(a, b)^2`.

When `mutual` is positive, `d` is solved in the interval `[|a - b|, a + b]` by 40 steps of bisection. The predicate is `lensArea(a, b, d) > mutual`, so the largest distance that keeps enough overlap is found. When `mutual` is zero, the discs are placed apart at `1.06 * (a + b)` so zero overlap is visibly zero. A tilt angle rotates the center-to-center axis; `layoutConjunction` defaults to -14 degrees, and the live workspace picks -18 or -42 degrees to use the frame well.

The whole outline is then scaled to a figure width of 1000 units. Each region is filled by concentric rows around its parent disc center, with a golden-angle offset per row (2.399 radians). A bisection chooses the row gap so the number of generated marks matches the region count. If tentative positions exceed the count, surplus places are thinned at regular intervals instead of truncating one side.

### Assumptions and limits

- The area model treats every account as one equal unit of area. It is an exact visual proportion of counts, not a Venn probability estimate.
- Counts come from GitHub at capture time. Profile counters can differ slightly from listed accounts, for example because of suspended accounts.
- The lens is computed with floating point trigonometry. The domain test asserts areas match counts within 1 percent. Positions are deterministic for the same inputs.
- Mark placement is a dense packing heuristic, not an optimization that guarantees equal spacing at every size. Positions carry no meaning.
- A tilt angle and outline bounds are layout choices, not data.
- Above 10,000 total related accounts the figure groups accounts per mark. Disc areas still use the real counts.

## Marks and selection

Each region has a fixed mark: ring for fans, solid dot for mutuals, dash for following. All marks of a relation share one SVG path, so the element count is constant at 17 regardless of profile size. Only path data grows.

Interaction:

- Selecting a mark or a row shows the account login and relation in the preview bar under the figure, with copy, profile link and close actions.
- Crosshairs connect the selected mark to the frame edges. Hovering shows the nearest mark within a 24-pixel reach on mouse devices.
- Hitting a mark uses nearest-mark search by squared distance over all regions.
- Choosing a relation group in the list fades the other regions; the list and figure stay in sync.
- Clicking empty space clears the selection.
- Marks are selectable only when both lists are complete and `perMark === 1`, meaning each mark is one account.

![Conjunction figure in the dark Observatory theme beside the linked account list](assets/conjunction-dark.webp)

*Observatory theme with the figure beside the linked account list.*

![Conjunction figure in the light Atlas theme with hollow rings, solid dots and dashes](assets/conjunction-light.webp)

*Atlas theme: the same encoding, with follow counts shown on curved rim labels.*

## Small, large and incomplete lists

| Case | Behavior |
| :--- | :--- |
| Empty profile | The figure returns null; the workspace shows text instead |
| One account | One disc with one mark; the test suite covers a single follower or mutual |
| Very small discs | Label switches from curved rim text to a straight label when it does not fit the rim |
| Very long lists | Above 10,000 accounts, one mark represents several; the hint under the figure states the number per mark; list still contains every account |
| Partial list | The figure switches to an apart plan: two separate discs, no overlap, dashed rim when loaded data is missing, gray dots for loaded accounts, relation unknown |
| Partial but expected count available | Disc area uses the larger of the expected count and loaded count, so area still reflects the real size |

When lists are partial, `layoutConjunction` is not called for the figure. `layoutApart` draws two discs side by side and the hint explains that the overlap is unknown. This makes it impossible to mistake an unavailable intersection for zero.

![Partial data state in the light theme with discs apart and an incomplete data notice](assets/partial-light.webp)

## Loading sequence and motion

On a completed analysis with mutuals and without reduced motion, the figure starts from an apart layout and slides the discs together once per analysis. The same account on both lists appears as one mark in each disc and becomes a solid mark at the meeting point. During the slide, the figure scales to keep the composition inside the viewport.

The comparison runs once per analysis object, not again after visiting another view. With `prefers-reduced-motion`, the final figure appears directly and no comparison animation runs. Progress remains visible as text. See [Motion and Interaction](Motion-and-Interaction.md).

## Zoom and pan

Zoom buttons appear only when the minimum gap between marks is below 14 pixels. Zooming stops when the gap reaches 28 pixels. At that point marks are comfortable to hit. Panning is available while zoomed:

- Drag with a 5-pixel movement threshold.
- Press a point to center the view there.
- Zoom in, zoom out and reset buttons live at the bottom right of the figure.
- Page scroll is never taken over by wheel zoom.

## Accessibility alternative

The figure has `role="img"` and an `aria-label` with follower, following and mutual counts. When discs are apart, the label carries the two list counts. The account list is the accessible version of the figure: it contains every account, its relation group, copy and profile actions, and a locate button that works without dragging. Selection changes are announced as status text in the preview bar while focus stays on the pressed control.

Keyboard and forced-colors behavior are tested. Screen readers, real phones and some browsers are not yet tested by people; see [Accessibility](Accessibility.md) and [Known Limitations](Known-Limitations.md).

## Performance

From `docs/design/DATA_VISUALIZATION.md`, median of five runs in headless Chromium 161 on an Apple M5 Pro, layout and draw in milliseconds, painting excluded:

| Accounts | Layout (ms) | Draw (ms) |
| ---: | ---: | ---: |
| 322 | 0.7 | 2.1 |
| 2,000 | 2.9 | 0.5 |
| 10,000 | 13.5 | 2.4 |
| 50,000 | 63 | 11 |

In the U4 frame measurements at 390 by 844 pixels in headless Chromium, 1,500 marks stayed under 16.7 ms per frame with full CPU and with CPU slowed 4 to 6 times; 9,500 marks with CPU slowed 4 times stayed near 16.6 to 17.5 ms per frame. These are laboratory results. A real mid-range phone has not been measured. More in [Performance](Performance.md).

## Why not a graph or canvas

A graph of one person's follows would be a star with every line leading to the center, suggesting connections between accounts that GitHub does not provide. The figure avoids that. SVG with one path per relation gives constant element count and 3.5 KB gzip of code. Canvas remains a fallback only if painting proves slow on real phones; D3, Sigma.js, Graphology and Three.js were rejected as unnecessary. See `docs/design/DATA_VISUALIZATION.md` and `docs/design/DECISIONS.md`.

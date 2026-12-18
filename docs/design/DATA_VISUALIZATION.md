[← Back to Documentation Index](../README.md) · [Design roadmap](../../DESIGN_ROADMAP.md)

# Data Visualization

Status: the constellation is in the app since U4 (`src/domain/conjunction.ts`, `src/features/network/NetworkFigure.tsx`). The chart rules apply to later milestones.

## Developer Constellation

The constellation is drawn as a conjunction, not as a force-directed graph. A graph of one person's follows is a star in which every line leads to the center, so lines add nothing. GitHub lists also say nothing about links between the other accounts, and none are drawn.

| Encoding | Meaning |
| :--- | :--- |
| Disc area | Number of followers, number followed |
| Overlap area | Mutual follows |
| One mark | One account |
| Hollow ring, patina | Follows you only |
| Solid dot, text color | Both ways |
| Dash, copper | You follow only |
| Small gray dot | Relation unknown |
| Position inside a region | No meaning |

Shape repeats color, so the figure works without color vision. Layout is deterministic for the same lists and frame.

## Interaction

| Need | Solution | State |
| :--- | :--- | :--- |
| Filter | Choosing a group fades the other marks | Done |
| Select | Press a mark, or "Show in figure" in the list. Crosshairs mark the account. | Done |
| Search | Field above the list | Done |
| Keyboard and screen reader | The list has every account and a button to show it. The figure has a text summary. | Keyboard tested, screen reader not tested |
| Profile preview | Avatar, relation, copy and a link to GitHub below the figure | Done |
| Zoom, pan, reset | Buttons, only when marks are closer than 14 px. Drag to pan, or press a place to center it. | Done |

## Rendering

All marks of a relation share one SVG path, so the figure has 17 elements at any size. The nearest mark is found by calculation.

| Accounts | Layout | Draw |
| ---: | ---: | ---: |
| 322 | 0.7 ms | 2.1 ms |
| 2,000 | 2.9 ms | 0.5 ms |
| 10,000 | 13.5 ms | 2.4 ms |
| 50,000 | 63 ms | 11 ms |

Median of five runs, headless Chromium 161 on an Apple M5 Pro. The first row includes warm-up, and painting is not included. Phones will be slower and were not measured.

| Option | Size, gzip | Verdict |
| :--- | ---: | :--- |
| SVG, own code | 3.5 KB | Used |
| Canvas | None | Fallback if painting is slow on real phones |
| D3 force, zoom, selection | 21 KB | No force layout is needed |
| Sigma.js and Graphology | 113 KB | Built for real graphs |
| Three.js | 130 KB | No benefit |

Above 10,000 accounts one mark stands for several, and the text below the figure says how many. Areas still follow the real counts.

[Tested range](evidence/figure-range.webp): no accounts, one account, only mutuals, no mutuals, one list inside the other, and 2,000 accounts. For an empty profile the product shows text instead. Very small discs have a straight label. The app was rendered with [small](evidence/u4-range-small.webp) and [large](evidence/u4-range-large.webp) profiles, up to 28,000 accounts.

When a list is incomplete, the discs stand apart. Their area follows the count on the profile, gray marks are the loaded accounts, and a dashed rim means that some are missing.

## Charts

| Form | Rule |
| :--- | :--- |
| Bars | Start at zero, neutral color, value printed next to each bar |
| Lines | Only with three or more snapshots (engineering milestone E) |
| Two snapshots | A list of changes, not a line |
| Language share | Bars, sorted, with names. No pie. |
| Missing data | Dashed outline and the word "Unknown". Never zero. |
| Lower bounds | "At least" or `≥` in front of the number |
| Demo data | Labeled in the same view |

Every chart has its values as text. Gridlines are 1 px in the divider color.

## Palettes

| Purpose | Dark | Light |
| :--- | :--- | :--- |
| Categories, fixed order | `#D9804F #2FA593 #BC962C #5C8FE0 #CF6488` | `#B0452D #00866F #9A7110 #3A66B8 #B84477` |
| Sequence, low to high | `#4A3A30 #7A533E #AE724F #E89B73 #F6CDB2` | `#E7CDBC #DCA487 #CC7552 #A8412A #6E2616` |
| Diverging | Patina, `--line-strong`, copper | Ocean ink, `--line-strong`, vermilion |

Neighboring categories were checked for protan, deutan and tritan vision and for 3:1 contrast on the surface. A sixth category becomes "Other". The diverging set is a rule without a tested ramp, since nothing uses it yet.

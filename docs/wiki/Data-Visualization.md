# Data Visualization

Status: the conjunction figure is in the app since version 1.3.0 (U4). The general chart rules in this document apply to later milestones and to existing simple bars. Canonical source: [docs/design/DATA_VISUALIZATION.md](https://github.com/AtaCanYmc/WhoDisGit/blob/main/docs/design/DATA_VISUALIZATION.md).

For the geometry, interaction and math, see [Conjunction Visualization](Conjunction-Visualization.md). This page covers design rules and encoding.

## The conjunction, not a graph

The network figure is a conjunction: followers and following as two discs with exact areas and an overlap for mutual follows. It is not a force-directed graph.

Why:

- A graph of one person's follows is a star with every line leading to the center, so lines would add little.
- GitHub lists say nothing about links between other accounts.
- Position in a force layout would suggest meaning that does not exist.

| Encoding | Meaning |
| :--- | :--- |
| Disc area | Followers count, followed count |
| Overlap area | Mutual follows |
| One mark | One account, unless lists exceed 10,000 total |
| Hollow ring, patina | Follows you only |
| Solid dot, text ink | Both ways |
| Dash, copper | You follow only |
| Small gray dot | Relation unknown (incomplete data) |
| Position inside a region | No meaning |

Shape repeats color. Layout is deterministic for the same inputs and frame. There is no grid or coordinate system, because it would invite reading meaning into positions. Crosshairs appear only for a selected account.

## Interaction rules

| Need | Solution | State in 1.3.0 |
| :--- | :--- | :--- |
| Filter relation | Choosing a list group fades other marks | Shipped |
| Select account | Press a mark, or locate from the list; crosshairs show it | Shipped |
| Search accounts | Field above the list | Shipped |
| Keyboard access | Full list with a locate button; text summary for the figure | Keyboard tested, screen reader not tested |
| Profile preview | Avatar, relation, copy and GitHub link under figure | Shipped |
| Zoom and pan | Buttons only when marks are closer than 14 px; drag or press to center | Shipped |

## Rendering

All marks of a relation share one SVG path, so the figure has 17 elements at any size. Nearest mark hit testing is calculated from mark positions rather than DOM order. Measurements from `docs/design/DATA_VISUALIZATION.md`, median of five runs in headless Chromium 161 on an Apple M5 Pro, painting excluded:

| Accounts | Layout (ms) | Draw (ms) |
| ---: | ---: | ---: |
| 322 | 0.7 | 2.1 |
| 2,000 | 2.9 | 0.5 |
| 10,000 | 13.5 | 2.4 |
| 50,000 | 63 | 11 |

Phones are slower and were not directly measured. Above 10,000 accounts one mark stands for several and the text below the figure says how many; disc areas still follow real counts. See [Performance](Performance.md) for frame timings.

Implementation options considered:

| Option | Size gzip | Verdict |
| :--- | ---: | :--- |
| SVG with own code | 3.5 KB | Used |
| Canvas | None | Fallback only if painting on real phones is slow |
| D3 force, zoom, selection | 21 KB | Rejected, no force layout needed |
| Sigma.js and Graphology | 113 KB | Rejected, built for real graphs |
| Three.js | 130 KB | Rejected, no benefit |

## Chart rules for later work

These rules are design commitments, not a claim that every chart type exists today:

| Form | Rule |
| :--- | :--- |
| Bars | Start at zero, neutral color, value printed next to each bar |
| Lines | Only with three or more snapshots (planned milestone E) |
| Two snapshots | A list of changes, not a line |
| Language share | Bars sorted with names; no pie charts |
| Missing data | Dashed outline and the word Unknown; never zero |
| Lower bounds | "At least" or the `>=` sign in front of the number |
| Demo data | Labelled in the same view |

Every chart has its values as text, and gridlines are 1 pixel in the divider color. The current repository view uses horizontal neutral bars for star counts with the numeric value as text.

## Palettes for future charts

| Purpose | Dark | Light |
| :--- | :--- | :--- |
| Categories, fixed order | `#D9804F #2FA593 #BC962C #5C8FE0 #CF6488` | `#B0452D #00866F #9A7110 #3A66B8 #B84477` |
| Sequence, low to high | `#4A3A30 #7A533E #AE724F #E89B73 #F6CDB2` | `#E7CDBC #DCA487 #CC7552 #A8412A #6E2616` |
| Diverging | Patina, line-strong, copper | Ocean ink, line-strong, vermilion |

Neighboring categories were checked for protan, deutan and tritan vision and for 3:1 contrast on the surface. A sixth category becomes "Other". The diverging set is a rule without a tested ramp because nothing uses it yet.

## Evidence in the repository

The design evidence folder contains captures of the figure range, including small and large profiles up to 28,000 accounts, incomplete data, and the comparison sequence: `docs/design/evidence/figure-range.webp`, `u4-range-small.webp`, `u4-range-large.webp`, `u4-comparison.webp` and `u4-comparison.webm`.

The isolated files in `docs/design/prototypes/` are design prototypes, not shipped features. The app's current figure is implemented from `src/domain/conjunction.ts` and `src/features/network/NetworkFigure.tsx`.

## Related pages

[Conjunction Visualization](Conjunction-Visualization.md) | [Spectral Atlas](Spectral-Atlas.md) | [Design System](Design-System.md) | [Motion and Interaction](Motion-and-Interaction.md) | [Accessibility](Accessibility.md)

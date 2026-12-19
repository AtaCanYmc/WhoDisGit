# Accessibility

Target: WCAG 2.2 AA. Automated checks are useful but find only part of accessibility problems and do not prove conformance. This page states what was tested, what was found and what is still open.

Canonical sources: [docs/design/ACCESSIBILITY.md](https://github.com/AtaCanYmc/WhoDisGit/blob/main/docs/design/ACCESSIBILITY.md), [docs/design/DESIGN_SYSTEM.md](https://github.com/AtaCanYmc/WhoDisGit/blob/main/docs/design/DESIGN_SYSTEM.md) and `e2e/app.spec.ts`.

![Network view in the light Atlas theme with the figure and account list](assets/demo-network-light.webp)

## App state in version 1.4.0

| Check | Result |
| :--- | :--- |
| Axe, 85 captured states | No issues |
| Text at 200 percent | 275 layouts from 640 px, nothing cut off |
| Figure | Has a text summary; every account, relation and locate button is in the list |
| Selection | Announced as a status message; focus stays on the pressed control |
| Panning | Pressing a place centers the view, so dragging is never required (WCAG 2.5.7) |
| Reduced motion | Comparison is skipped; tested |
| Forced colors | Discs, marks and labels use system colors; tested in Chromium emulation |
| Keyboard | Focus order, visible focus and long-list focus verified in browser tests |

The account list is the accessible version of the figure, not a fallback. On phones it starts below the figure; a browser test found that the list previously had no rows until scrolled near, so the Tab key skipped it. First and last rows now always exist so keyboard navigation reaches the list.

## Earlier milestone evidence

| Milestone | Checks |
| :--- | :--- |
| After U1 | Axe in 31 states, no issues. Lighthouse accessibility 100. No sideways scrolling from 320 to 2560 px. Smallest target 24 px or more. Color pairs tested in CI. Forced colors in Chromium emulation |
| After U2 | Axe in 53 states, no issues. Lighthouse accessibility 100 for landing. No text wider than its box at 320 px in five languages. Focus moves after opening or leaving the demo. Figure has a text description with three counts |
| After U3 | Axe in 79 states, no issues, also in every view and Settings, two themes and two screen sizes. Lighthouse accessibility 100 for landing and demo. No sideways scrolling at 320 px in four views and five languages. Focus after analysis moves to the profile heading `h1`. Long lists report position and list size. Repository table uses real headers and `aria-sort`; phone layout keeps table roles. Forced colors checked |
| After U7 (1.4.0) | Text at 200 percent in 275 layouts and wider text spacing, nothing cut off. The account list scrolls in its own area on desktop and keeps keyboard order |
| After U6 (1.4.0) | Axe in 85 states, no issues, and in every view in Chromium, WebKit and Firefox. Targets of at least 24 px in 1,275 layouts, 40 px in lists. The installed app may be turned |
| After U5 (1.4.0) | Axe in 85 states, no issues. No motion at all with reduced motion, tested. One status message at the start and one at the end of an analysis. Copied names and deleted data are announced |
| After U4 (1.3.0) | Axe in 83 states, no issues. Figure, selection, pan, reduced motion and forced colors as above |

The automated test in `e2e/app.spec.ts` runs axe against WCAG 2.1 A and AA and also fails on page errors, CSP violations and unexpected network hosts. It loads the production build.

## What is not tested

- VoiceOver, NVDA, TalkBack or any other screen reader.
- Real phones. Performance and touch behavior were tested only in emulated or slowed-CPU environments.
- Safari on a real device. Browser tests run in Chromium, WebKit (the engine of Safari) and Firefox, and Safari was checked by hand in the iPhone simulator.
- Forced colors in a real Windows high-contrast theme.
- Testing with people with disabilities.

These are listed as open risks in the design roadmap, with checks on real phones open from U6 and the full accessibility review in U7.

## Lighthouse is not conformance

Lighthouse accessibility scores 100 on the landing page and demo. That score reflects a subset of automated audits at one moment, not WCAG 2.2 AA compliance. Likewise, axe reporting no issues in captured states does not clear untested assistive technology or future states. The project does not claim full accessibility compliance.

## Design commitments

From `docs/design/ACCESSIBILITY.md`, requirements for later milestones:

1. The account index stays next to the figure as the accessible version.
2. Progress is announced per stage, not per page.
3. Unknown relations are words, not a dash alone.
4. Every view has one `h1` and sections with headings.
5. The long index keeps keyboard order and announces its size.
6. Focus moves to the result heading after an analysis the user started.

Several of these are implemented since 1.3.0: the index beside the figure, virtualized keyboard order and announced list size, and focus moving to the profile heading after analysis. Progress announcements and heading structure are covered by existing tests partly but remain part of ongoing review where not explicitly listed as tested.

## Interaction accessibility specifics

- **Targets:** main controls 48 px high, secondary 40 px, the recent-search remove control was fixed from 7 by 12 px to a full 32 px target. The 20 px checkbox sits in a larger label.
- **Focus:** 2 px outline in text color with 3 px offset; dialogs use the native top layer.
- **Keyboard:** every account action has a button; terminal rows remain reachable with Tab faster than scroll.
- **Figure:** `role="img"` with count label; relation marks use shape and color; selecting a mark shows a status message with login and relation.
- **Forms:** explicit labels, error messages tied to state, token field masked with show/hide label.
- **Zoom:** no wheel capture; zoom controls and press-to-center make dragging optional.
- **Reduced motion:** final state rendered directly.
- **Contrast:** `src/theme.test.ts` enforces 4.5:1 for text pairs and UI pairs on all three surfaces.

## Related pages

[Spectral Atlas](Spectral-Atlas.md) | [Typography and Color](Typography-and-Color.md) | [Conjunction Visualization](Conjunction-Visualization.md) | [Design System](Design-System.md) | [Known Limitations](Known-Limitations.md) | [Design Roadmap](Design-Roadmap.md)

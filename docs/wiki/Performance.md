# Performance

Performance evidence for WhoDisGit comes from lab measurements recorded in [docs/design/PERFORMANCE_BUDGET.md](https://github.com/AtaCanYmc/WhoDisGit/blob/main/docs/design/PERFORMANCE_BUDGET.md). There is no field data from real visitors, and no measurement on a real phone yet. Treat the numbers below as laboratory values, not as a promise for every device.

## Lighthouse (version 1.4.0)

Method from the budget document: Lighthouse 13.9.0 and headless Chromium 161 on an Apple M5 Pro, Node.js 26.15, production build served by `vite preview` on port 4180, one run each with default throttling, repeated twice when a limit is missed. Measurements cover the landing page and the demo workspace only.

| Audit | Mobile | Desktop |
| :--- | ---: | ---: |
| Performance | 100 | 100 |
| Accessibility | 100 | 100 |
| Best practices | 100 | 100 |
| SEO | 92 | 92 |
| Largest Contentful Paint, start page | 0.93 s | 0.25 s |
| Largest Contentful Paint, demo | 0.90 s | 0.37 s |
| Cumulative Layout Shift | 0 | 0 |

One CI run measured a layout shift of 0.133 in the demo on a simulated phone, above the limit of 0.1. Other runs measured 0. On a slow processor the footer was painted before the demo. This is fixed after 1.4.0.

Lighthouse accessibility 100 is an automated score, not WCAG conformance. See [Accessibility](Accessibility.md).

SEO scores 92 against an acceptance target of 95. The only failing audit is `robots-txt`: Lighthouse fetches that file under the page policy, and `connect-src https://api.github.com` blocks it. The same build without the policy scored 100. Search engines are not affected because they request the file themselves, and `https://atacanymc.com.tr/robots.txt` is valid. Adding `'self'` to `connect-src` would raise the score but loosen the rule that the app talks only to the GitHub API.

## Bundle sizes (version 1.4.0, scripts and languages after 1.5.0)

| Asset | Size | Limit |
| :--- | ---: | ---: |
| First view JavaScript with Turkish, gzip | 81.0 KB | 94 KB |
| Each other language, gzip | 3.9 to 4.5 KB | 20 KB for all four |
| Texts of results, each language, gzip | 2.7 to 3.1 KB | 30 KB for all five |
| Result chunk JavaScript, gzip | 10.3 KB | 15 KB |
| CSS, gzip | 8.5 KB | 12 KB |
| Self-hosted fonts | 84.1 KB | 95 KB |

The result view is a separate chunk requested in parallel with analysis data, so the landing and first paint do not carry it. The budget is 94 KB gzip for first-view JavaScript and 95 KB for fonts. Since the texts of one language load at a time, the output stays well below the first.

The design budget also sets these limits: Performance 95, Accessibility 100, Best practices 95, SEO 92, LCP 2.5 s, CLS 0.1, INP 200 ms (requires field data), first-view JavaScript 94 KB gzip, results 15 KB, CSS 12 KB and fonts 95 KB. CI enforces them since U7, except INP.

## List virtualization

The account list and repository table use custom virtualization. Only rows near the viewport stay in the document, at most 96 rows for the account list. The account list was measured after U3 with 10,000 accounts at 1440 pixels wide in headless Chromium. Values are time between frames, median and 95th percentile:

| Scroll speed | Full CPU | CPU slowed 4 times |
| :--- | :--- | :--- |
| 60 px per frame | 16.7, 18.9 ms | 16.6, 20.0 ms |
| 400 px per frame, extreme flick | 16.7, 17.6 ms | 16.8, 18.8 ms |

These runs used embedded avatars. With a separate simulated request per avatar, the extreme flick reached 29 ms per frame and 111 ms with the CPU slowed 4 times, while normal scrolling stayed at 60 frames per second. Real avatars from GitHub were not measured.

The repository table shows the first 100 rows and then all rows on request. A table with variable row heights is not virtualized simply.

## Conjunction figure layout

Layout and draw time from the data visualization document, measured in headless Chromium 161 on an Apple M5 Pro and excluding painting. Median of five runs:

| Accounts | Layout (ms) | Draw (ms) |
| ---: | ---: | ---: |
| 322 | 0.7 | 2.1 |
| 2,000 | 2.9 | 0.5 |
| 10,000 | 13.5 | 2.4 |
| 50,000 | 63 | 11 |

All marks of one relation share a single SVG path, so the figure keeps about 17 DOM elements regardless of account count. Mark hit testing uses computed positions rather than DOM order. Above 10,000 accounts one mark stands for several accounts and marks are not individually selectable; the list still contains every account. See [Conjunction Visualization](Conjunction-Visualization.md).

## Figure frame timing after U4

Measured at 390 by 844 pixels in headless Chromium. Values are time between frames, median and 95th percentile:

| Marks | CPU | Comparison | Dragging |
| ---: | :--- | ---: | ---: |
| 1,500 | Full speed | 16.7, 17.3 ms | 16.7, 17.4 ms |
| 1,500 | Slowed 4 times | 16.6, 17.7 ms | 16.6, 17.7 ms |
| 1,500 | Slowed 6 times | 16.7, 18.6 ms | 16.6, 18.0 ms |
| 9,500 | Slowed 4 times | 16.7, 17.4 ms | 16.6, 17.5 ms |

The slowest single frame of the comparison took 35 ms with full CPU, 71 ms with CPU slowed 4 times and 108 ms with CPU slowed 6 times. A slowed desktop is not a phone because its graphics are faster. Measuring on a real mid-range phone remains an open task in milestone U4, and the canvas fallback is only considered if that test shows a need.

## What keeps the app fast

- No runtime animation library. The comparison uses CSS transforms and a small amount of custom code.
- No D3, Sigma.js, Graphology, Three.js, Motion or GSAP bundled. See the dependency review in the budget document.
- Self-hosted fonts with a metric-matched fallback font to avoid layout shift.
- The lazy result chunk placeholder reserves viewport height so the footer does not jump when results arrive. An earlier layout shift of 0.16 was fixed this way.
- Network progress updates are tied to actual page responses; no polling timer exists.
- The demo profile uses embedded local avatars and makes no network requests, so it measures the interface without network variance.

## What is not proven

- No real-user field data (Core Web Vitals, INP) exists. The INP budget cannot be evaluated from lab runs alone.
- No real mid-range phone measurement exists for layout, touch or animation.
- Only the landing page and demo were profiled with Lighthouse; full analysis of a large real account was not Lighthouse-audited.
- Safari and Firefox were not part of the test browser matrix.
- Performance budgets are not yet enforced in CI; that is part of design roadmap U7.

To repeat the measurements locally:

```bash
npm run build
npx vite preview --port 4180 --strictPort
npx lighthouse http://localhost:4180/ --view
npx lighthouse http://localhost:4180/ --preset=desktop --view
```

Run runs one after another, because parallel runs distort timings.

## Related pages

[Architecture](Architecture.md) | [Testing](Testing.md) | [Accessibility](Accessibility.md) | [Known Limitations](Known-Limitations.md) | [Design Roadmap](Design-Roadmap.md)

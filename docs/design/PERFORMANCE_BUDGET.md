[← Back to Documentation Index](../README.md) · [Design roadmap](../../DESIGN_ROADMAP.md)

# Performance Budget

## Baseline

Commit `28d45ea`, production build served by `vite preview`. Lighthouse 13.9.0, headless Chromium 161, Apple M5 Pro, Node.js 26.15, three runs each, default throttling. Laboratory values only. There is no field data, so nothing can be said about INP for real users.

| | Mobile | Desktop |
| :--- | ---: | ---: |
| Performance | 100 | 100 |
| Accessibility | 100 | 100 |
| Best practices | 100 | 100 |
| SEO | 91 | 91 |
| Largest Contentful Paint | 0.90 s | 0.24 s |
| Total Blocking Time | 0 ms | 0 ms |
| Cumulative Layout Shift | 0 | 0 |

The runs differed by about 1 ms. SEO loses points for `robots.txt`, see [After U2](#after-u2). Only the start screen was measured.

| Asset | Raw | Gzip |
| :--- | ---: | ---: |
| JavaScript | 278.9 KB | 85.4 KB |
| CSS | 48.4 KB | 8.5 KB |
| Fonts | 0 | 0 |

## After U1

Same method and computer, start screen only.

| | Mobile | Desktop |
| :--- | ---: | ---: |
| Performance, Accessibility, Best practices, SEO | 100, 100, 100, 91 | 100, 100, 100, 91 |
| Largest Contentful Paint | 0.90 s | 0.24 s |
| Total Blocking Time | 0 ms | 0 ms |
| Cumulative Layout Shift | 0 | 0 |

JavaScript is 249.8 KB (81.2 KB gzip), CSS 22.2 KB (5.4 KB gzip), and fonts 84 KB.

## After U2

Same method and computer, landing page.

| | Mobile | Desktop |
| :--- | ---: | ---: |
| Performance, Accessibility, Best practices, SEO | 100, 100, 100, 92 | 100, 100, 100, 92 |
| Largest Contentful Paint | 0.90 s | 0.24 s |
| Total Blocking Time | 0 to 14 ms | 0 ms |
| Cumulative Layout Shift | 0 | 0 |

JavaScript is 281.9 KB (92.1 KB gzip), CSS 30.3 KB (7.0 KB gzip). One desktop run had an LCP of 0.37 s.

SEO misses its limit of 95 because of one audit, `robots-txt`. Lighthouse loads that file under the rules of the page, and `connect-src https://api.github.com` blocks it. The same build without the policy scored 100. Search engines are not affected: they request the file themselves, and `https://atacanymc.com.tr/robots.txt` is valid. Adding `'self'` to `connect-src` should fix the score but would loosen the rule that the app talks only to the GitHub API.

## After U3

Same method and computer. The demo opens the workspace directly, without network data.

| | Landing, mobile | Landing, desktop | Demo, mobile | Demo, desktop |
| :--- | ---: | ---: | ---: | ---: |
| Performance, Accessibility, Best practices, SEO | 100, 100, 100, 92 | 100, 100, 100, 92 | 100, 100, 100, 92 | 100, 100, 100, 92 |
| Largest Contentful Paint | 0.90 s | 0.24 s | 0.90 s | 0.24 to 0.37 s |
| Cumulative Layout Shift | 0 | 0 | 0 | 0 |

JavaScript is 269.2 KB (89.9 KB gzip) for the first view and 18.8 KB (6.5 KB gzip) for the results, which load together with the data. CSS is 33 KB (7.3 KB gzip). The footer first jumped when the results arrived, with a layout shift of 0.16. Reserved space fixed it.

Scrolling a list of 10,000 accounts at 1440 px, time between frames in headless Chromium:

| Speed | Full CPU, median and 95% | CPU slowed 4 times |
| :--- | ---: | ---: |
| 60 px per frame | 16.7, 18.9 ms | 16.6, 20.0 ms |
| 400 px per frame, an extreme flick | 16.7, 17.6 ms | 16.8, 18.8 ms |

At most 96 rows are in the document. These runs used embedded avatars. With a separate, simulated request for each avatar, the extreme flick dropped to 29 ms per frame, and 111 ms on the slowed CPU, while normal scrolling stayed at 60 frames per second. Real avatars from GitHub were not measured.

## After U7

`npm run check:size` and `npm run check:lighthouse` enforce the limits in CI. The size check is also part of `npm run ci` and so of every commit. One slow Lighthouse run is repeated twice, and the median counts.

| Page | Performance | Accessibility | Best practices | SEO | Largest Contentful Paint |
| :--- | ---: | ---: | ---: | ---: | ---: |
| Start page, mobile and desktop | 100 | 100 | 100 | 92 | 0.91 s, 0.24 s |
| Demo, mobile and desktop | 100 | 100 | 100 | 92 | 0.90 s, 0.37 s |

One run on GitHub, for the release pull request of 1.4.0, had a layout shift of 0.133 in the demo on a simulated phone, as the median of three. The runs before and after measured 0. On a slow processor the browser painted an empty page with the footer before the demo appeared. It was reproduced with a processor slowed 6 times. Since the fix after 1.4.0 the demo starts before the first paint, and the same measurement gives 0.

Gzipped sizes: first view 93.4 KB JavaScript, results 10.2 KB, CSS 8.5 KB, fonts 84.1 KB.

## After U6

Lighthouse for the landing page: 100, 100, 100 and 92, no layout shift, Largest Contentful Paint 0.92 s on mobile and at most 0.37 s on desktop, slowest of three runs each. JavaScript is 280.0 KB (93.4 KB gzip) for the first view and 29.3 KB (10.1 KB gzip) for the results. CSS is 37.3 KB (8.3 KB gzip).

A real phone was not measured. This is still open from U4.

## After U5

Lighthouse for the landing page and the demo: 100, 100, 100 and 92, no layout shift, Largest Contentful Paint 0.90 s on mobile and at most 0.37 s on desktop, one run each. JavaScript is 279.3 KB (93.2 KB gzip) for the first view and 29.1 KB (10.0 KB gzip) for the results. CSS is 35.5 KB (8.0 KB gzip).

No task above 50 ms occurred during motion. Time between frames at 390 by 844 px with 1,500 marks in headless Chromium, median, 95% and slowest:

| Motion | Full CPU | Slowed 4 times | Slowed 6 times |
| :--- | ---: | ---: | ---: |
| Zoom in | 16.6, 17.7, 17.7 ms | 16.9, 18.8, 18.8 ms | 16.5, 18.6, 18.6 ms |
| Workspace to start page | 16.6, 18.7, 20.1 ms | 16.6, 18.5, 51.5 ms | 16.7, 18.9, 67.1 ms |

The slowest frame of the page change is the snapshot that the browser takes. Without the transition it was 18 ms and 23 ms on the slowed CPU.

## After U4

Lighthouse is unchanged for the landing page and the demo: 100, 100, 100 and 92, no layout shift, Largest Contentful Paint 0.90 s on mobile and 0.24 s on desktop. JavaScript is 277.7 KB (92.6 KB gzip) for the first view and 27.9 KB (9.6 KB gzip) for the results. CSS is 35.3 KB (7.8 KB gzip).

Time between frames at 390 by 844 px in headless Chromium, median and 95%:

| Marks | CPU | Comparison | Dragging |
| ---: | :--- | ---: | ---: |
| 1,500 | Full | 16.7, 17.3 ms | 16.7, 17.4 ms |
| 1,500 | Slowed 4 times | 16.6, 17.7 ms | 16.6, 17.7 ms |
| 1,500 | Slowed 6 times | 16.7, 18.6 ms | 16.6, 18.0 ms |
| 9,500 | Slowed 4 times | 16.7, 17.4 ms | 16.6, 17.5 ms |

The slowest single frame of the comparison took 35 ms, 71 ms and 108 ms on the slowed CPU. A slowed desktop is not a phone: its graphics are faster. A test on a real mid-range phone is still needed.

## Landing prototype

Same method, served by a plain file server without compression. It has no React, so this shows only that the design itself is cheap.

| | Mobile | Desktop |
| :--- | ---: | ---: |
| Performance | 100 | 100 |
| Largest Contentful Paint | 1.08 s | 0.29 s |
| Cumulative Layout Shift | 0.001 | 0.038 |
| Transferred, fonts included | 109 KB | 109 KB |

Best practices was 96 because the file server has no favicon. The desktop layout shift came from the font swap. The app has a fallback font with matching metrics.

## One language at a time

Until PR09, the first file had the texts of all five languages and reached 102.0 of 105 KB. Now it has Turkish only, and another language is a second file that loads before the first render.

| First view, gzip | Before | After |
| :--- | ---: | ---: |
| JavaScript, Turkish | 102.0 KB | 82.7 KB |
| JavaScript, another language | 102.0 KB | 88.3 to 89.1 KB |
| First Contentful Paint, Turkish | 1,384 ms | 1,284 ms |
| First Contentful Paint, English | 1,384 ms | 1,452 ms |

Paint times are medians of nine loads in Chromium with 1.6 Mbit/s, 150 ms latency and a four times slower CPU. Other languages pay 68 ms for the second request. A preload hint would avoid it, but the start script would need the file names of the build.

The limit went down to 98 KB, so that the first file and one language stay within the earlier 105 KB.

After PR13, texts that appear only in a result moved to files of their own, about 3 KB for each language. The first file went from 83.4 to 81.0 KB, and another language from about 6.6 to 4.3 KB. The limits are 94 KB for the first file, 5 KB for a language and 6 KB for its texts of results, which is 105 KB together.

## Budgets

| Metric | Limit |
| :--- | ---: |
| Performance, Accessibility, Best practices, SEO | 95, 100, 95, 92 |
| Largest Contentful Paint | 2.5 s |
| Cumulative Layout Shift | 0.1 |
| INP | 200 ms, field data needed |
| JavaScript for the first view, with Turkish | 94 KB gzip (brief: 180 KB) |
| JavaScript for the four other languages, one is loaded | 20 KB gzip together |
| JavaScript for the texts of results in five languages, one is loaded with a result | 30 KB gzip together |
| JavaScript for the results | 15 KB gzip |
| JavaScript shared by the results and the comparison | 3 KB gzip |
| JavaScript for the comparison, loaded when opened | 6 KB gzip |
| JavaScript for the repository details, loaded when opened | 5 KB gzip |
| JavaScript for the observation history, loaded in the Changes view | 9 KB gzip |
| JavaScript for the identity card, loaded when opened | 12 KB gzip |
| Fonts inside of saved cards, loaded when saving | 90 KB gzip |
| CSS | 12 KB gzip |
| Fonts for the first view | 95 KB |

The limit for SEO is 92 instead of 95, because the security policy blocks Lighthouse's own request for `robots.txt`. Search engines are not affected. U7 lowered the JavaScript limit from 130 KB, so that a heavy addition is noticed.

The whole app stays below the JavaScript limit. The result views load separately since U3.

## Dependency and license review

Reviewed on 2026-12-19. `npm audit` finds no known vulnerabilities.

| Shipped | License | Text shipped |
| :--- | :--- | :--- |
| react, react-dom, scheduler | MIT | Since U7 |
| lucide-react | ISC, some icons MIT | Since U7 |
| Archivo, Geist Mono | OFL 1.1 | Since U7, before only in the repository |

The build writes `licenses.txt` from the packages that are really in the bundle, and fails if a package has no license text. The footer links to it. React 19, Vite 8 and `@vitejs/plugin-react` 6 are available. They are major updates and not part of this milestone.

## Dependencies

Sizes are bundled, minified and gzipped, without React.

| Package | Size | License | Decision |
| :--- | ---: | :--- | :--- |
| Archivo, Geist Mono | 84 KB | OFL 1.1 | Added in U1, self-hosted. No package needed. |
| Motion 15.0 | 44 to 58 KB | MIT | Not now. CSS and 900 ms of own code cover the plan. |
| GSAP 3.15 | 27 KB, 44 KB with ScrollTrigger | Own free license | No. No scroll sequences planned. |
| D3 modules | 21 KB | ISC | No. |
| Sigma.js 4.1, Graphology 0.26 | 113 KB | MIT | No. |
| Three.js 0.187 | 130 KB | MIT | No. |

The proposal needs no new runtime dependency. U5 confirmed this: View Transitions cover the page change.

## Repeat the measurement

```bash
npm run build
npx vite preview --port 4180 --strictPort
npx lighthouse http://localhost:4180/ --view
npx lighthouse http://localhost:4180/ --preset=desktop --view
```

Run the tests one after another. Parallel runs distort the timings.

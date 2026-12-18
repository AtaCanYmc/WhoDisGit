[← Back to Documentation Index](../README.md) · [Design roadmap](../../DESIGN_ROADMAP.md)

# Design Audit

Audit date: 2026-12-19. Audited commit: `28d45ea`. Version 1.2.0 on `main` differs only in version numbers. The live site served 1.2.0 on the same day.

Screens were rendered in Chromium from the production build, with the fictional profile in `tools/fixture.mjs`. The live site was opened only on its start screen, to avoid capturing real people.

| Evidence | File |
| :--- | :--- |
| Start screen | [baseline-landing](evidence/baseline-landing.webp) |
| Result, desktop | [baseline-result](evidence/baseline-result.webp) |
| Result, 390 px | [baseline-mobile](evidence/baseline-mobile.webp) |
| Incomplete data | [baseline-partial](evidence/baseline-partial.webp) |

Account cards look empty in full-page captures. This comes from `content-visibility` and is not a defect.

## Interfaces inspected

Start screen, loading, result, incomplete data, rate limit, unknown user, empty search, snapshot comparison, raw JSON view, and settings. Widths: 320, 375, 390, 430, 768, 1024, 1280, 1440, 1920 and 2560 px. Both themes were captured at 1440, 768 and 390 px. All five languages were captured, though not at every width.

## What works

- The product is honest. Incomplete lists, lower bounds and unknown values are stated.
- No sideways scrolling at any tested width.
- Axe finds one problem type in all captured states (D7).
- Loading is fast. See [Performance budget](PERFORMANCE_BUDGET.md).

## Findings

| # | Severity | Finding | Evidence |
| :--- | :--- | :--- | :--- |
| D1 | High | The start screen does not say what the product does. A form with a token field is the first and only content, and the subtitle is hidden on phones. | `Dashboard.tsx`, `AnalysisForm.tsx` |
| D2, fixed in U1 | High | Nothing identifies the product. Slate surfaces, cyan accent, system font, and the GitHub cat as the logo. | Baseline captures |
| D3 | High | "Unfollowers" names people who may never have followed. The Turkish metric label is the English word. | `metricUnfollowers` in `translations.ts` |
| D4 | High | When a list is skipped to save quota, the page says the limit is exhausted. Requests remained in the test. | `rateLimitResetAt` is also set for skipped lists, and `RateLimitBanner` has one title |
| D5 | Medium | The Followers metric opens "Fans", a different number. No view lists all followers. | `onOpenNetwork('fans')` in `ProfileSection.tsx` |
| D6 | Medium | Comparison labels say "Since Last Scan", but the baseline changes only when the user replaces it. | `snapshotTabLost`, `docs/STORAGE.md` |
| D7, fixed in U1 | Medium | The button that removes a recent search measures 7 by 12 px. WCAG 2.2 asks for 24 px. | Axe `target-size` |
| D8 | Medium | All ten metrics look alike, in ten bordered boxes with several icon colors. Nothing leads. | `baseline-result` |
| D9, fixed in U1 | Medium | Most text is 12 px or smaller: about 360 of 380 text runs on the result page. | Computed font sizes |
| D10 | Medium | The result page is about 2,760 px tall on desktop and 3,700 px on a phone, has no navigation, and scrolls inside lists. | `tools/capture-app.mjs` |
| D11, fixed in U1 | Medium | Comparison tabs are cut off on the right, without a hint that more exist. | 1440 px capture with changes |
| D12, fixed in U1 | Low | "Hireable" is hard-coded English. | `ProfileSection.tsx:99` |
| D13, fixed in U1 | Low | Large numbers have no separators, for example `3246`. | Metric cards |
| D14, fixed in U1 | Low | On phones, repository sort buttons show only icons, and "Source repos" is cut off. | `baseline-mobile` |
| D15, fixed in U1 | Low | At 320 px in German, the product name breaks into three lines. | 320 px capture |
| D16 | Low | Page title and description are Turkish only. Known, see the [Engineering audit](../ENGINEERING_AUDIT.md). | `index.html` |

D1 is fixed in U2, and so is D16 except for social previews, which stay in English. The relation names of D3 changed in U2 as well. D3 to D6, D8 and D10 are fixed in U3: new terms, two quota messages, a list of all followers, groups ranked by size of type, and four views without inner scrolling.

## Functions that must not regress

Checked after U3 with unit and browser tests. Profile details were checked in the captured pages. Installing the app was not tried again.

- [x] Analysis by username, cancel, retry, and stale results discarded
- [x] Optional token: show or hide, use for retry, kept in memory only
- [x] Deep links `?username=`, `?user=`, `?raw=1`, and removal of credentials from links
- [x] Recent searches, remembered username, removal of both
- [x] Not following back, fans, mutuals, all following, lost and new followers
- [x] Search, sort order, copy a username, open a profile
- [x] Repository search, minimum stars, year, four sort orders, clear filters, fork and archived labels
- [x] CSV, JSON, Markdown and NDJSON export of the visible rows
- [x] Baseline comparison and replacement, snapshot export and import, deletion of local data
- [x] Profile details, forks, gists, primary language, sources
- [x] Contribution chart only after consent
- [x] Completeness notices, `≥` for lower bounds, the word "Unknown" for unknown
- [x] Rate-limit countdown, not-found, network and server errors
- [x] Five languages, two themes, system theme on first visit, no theme flash
- [x] Installable app, GitHub Pages sub-path, Content Security Policy

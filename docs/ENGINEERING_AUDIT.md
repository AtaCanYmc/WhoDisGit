[← Back to Documentation Index](README.md) · [Root Repository](../README.md)

# Engineering Audit

Audit date: 2026-12-19. Audited commit: `ca578f0` (`main`, version 1.1.0). Line numbers refer to that commit.

Each finding was confirmed in the source or by running a command. "Fixed" means fixed on the branch that adds this document. Fixes that change runtime behavior have regression tests, except C10, S4 and S8, which were checked by inspection.

## Baseline

| Check | Result at `ca578f0` |
| :--- | :--- |
| `npm ci` | Passed |
| `npm run ci` (type-check and build) | Passed |
| Bundle | 266.08 kB JavaScript (75.53 kB gzip), 51.59 kB CSS (8.73 kB gzip) |
| `npm audit` | 1 moderate advisory (`semver`, development only) |
| Tests, linter | None existed |
| CI, CodeQL, Pages deployment | Passing on `main` |
| Live site | Served the same commit at `https://atacanymc.com.tr/WhoDisGit/` |
| Open pull requests | #52, the Release Please proposal for 1.1.1 |

## Correctness findings

| # | Severity | Finding | Evidence | Status |
| :--- | :--- | :--- | :--- | :--- |
| C1 | High | A list cut short was treated as complete. `fetchAllPages` stopped at the first page with fewer than 100 items, but GitHub can return short pages mid-list. | `GithubDashboard.tsx`, `fetchAllPages` | Fixed. Pagination follows `Link` headers. |
| C2 | High | That list was then saved as the snapshot baseline, which produced false "new follower" reports later. | `GithubDashboard.tsx`, snapshot block in `runAnalysis` | Fixed. Partial data is never stored or compared. |
| C3 | High | No protection against stale responses. A slow analysis could overwrite a newer one. | No `AbortController` or run check in `runAnalysis` | Fixed. A new run aborts the previous one. |
| C4 | High | People were matched by login, so a rename appeared as one lost and one new follower. | `new Set(... u.login.toLowerCase())` | Fixed. Matching uses numeric IDs. |
| C5 | Medium | Repositories were capped at 500 and errors were swallowed, so totals were silently too low. | `Math.min(..., 5)` and `if (!res.ok) break` in `fetchReposAndStars` | Fixed. No cap, and incomplete totals show `≥`. |
| C6 | Medium | Full browser storage turned a successful analysis into a "Server Error". | `localStorage.setItem` inside the main `try` | Fixed. Results stay and a notice appears. |
| C7 | Medium | Every HTTP 403 was reported as a rate limit. HTTP 429 and `Retry-After` were not handled. | `res.status === 403` branches | Fixed. |
| C8 | Medium | Analyzing a very large account anonymously used the whole hourly quota and then failed. | No check of the remaining quota | Fixed. Lists that cannot finish are skipped. |
| C9 | Low | Error text stayed in the old language after a language change. | Translated strings stored in state | Fixed. |
| C10 | Low | The header always showed `v1.0`. | Hard-coded in JSX | Fixed. |
| C11 | Low | Several labels were Turkish in every language, and two showed Turkish and English together. | `title="Kaldır"`, `Temizle / Clear Filters` | Fixed. |

## Security and privacy findings

| # | Severity | Finding | Evidence | Status |
| :--- | :--- | :--- | :--- | :--- |
| S1 | High | Tokens were accepted from the URL (`pat`, `token`). The address bar was cleaned afterwards, but the first request had already sent the token to the web host. | `params.get('pat')` | Fixed. They are removed unread, and the user is told to revoke the token. |
| S2 | High | "Remember me" stored the token as plain text in `localStorage`. | `setItem('whodisgit_pat', ...)` | Fixed. Tokens stay in memory and saved ones are deleted on start. |
| S3 | High | Each analysis sent the analyzed username and the visitor's IP address to `ghchart.rshah.org`, although the documentation promised requests to GitHub only. | `<img src="https://ghchart.rshah.org/...">` | Fixed. The chart loads only after consent. |
| S4 | Medium | Google Fonts was contacted on every visit for two fonts that no style used. | `index.html`, `src/index.css` | Fixed. Removed, with no visual change. |
| S5 | Medium | No Content Security Policy. | `index.html` | Fixed, within the limits listed in `SECURITY.md`. |
| S6 | Medium | Stored snapshots were used without validation. | `JSON.parse(storedSnapshotRaw)` | Fixed. |
| S7 | Low | User list Markdown exports did not escape cell text. | `exportData('md')` | Fixed. |
| S8 | Low | The token link requested the `read:user` scope, which the app does not need. | `scopes=read:user` | Fixed. No scope is requested. |

## Maintainability findings

| # | Finding | Status |
| :--- | :--- | :--- |
| M1 | `GithubDashboard.tsx` had 1,683 lines that mixed transport, domain logic, storage, exports and UI. | Fixed. See [Architecture](ARCHITECTURE.md). |
| M2 | Export and CSV sanitizing code existed twice. | Fixed. One implementation. |
| M3 | CI used Node.js 20, which is past its end of life, while the documentation promised support for 18. | Fixed. CI uses 24 and `engines` states the supported range. |
| M4 | Documentation listed wrong versions, storage keys, types and headers, and described whole-list comparison as O(1). | Fixed. Set lookups are O(1) on average. Comparing two lists is O(n + m). |

## Open items

| Item | Reason |
| :--- | :--- |
| Labels such as "Unfollowers" describe people who never followed. | Terminology belongs to Milestone J. The internal names are already accurate. |
| Long lists are not virtualized. They use `content-visibility`, which skips offscreen rendering but still creates the elements. | Planned for Milestone F. |
| Lighthouse was measured only for the start screen. | See the [Performance budget](design/PERFORMANCE_BUDGET.md). Other views follow with the redesign. |
| The page title and description are Turkish only. | Planned for Milestone K. |

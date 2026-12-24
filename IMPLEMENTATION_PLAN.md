# Implementation plan

Reviewable PR sequence for [ROADMAP.md](ROADMAP.md). The [feature catalog](FEATURE_LIST.md) specifies each ID's status, priority, dependencies, modules, API, complexity, acceptance and targeted tests. [ARCHITECTURE.md](ARCHITECTURE.md), [TECHNICAL_FEASIBILITY.md](TECHNICAL_FEASIBILITY.md) and [DESIGN_ROADMAP.md](DESIGN_ROADMAP.md) supply implementation contracts. Tasks below are prospective and ordered. Independently deployable groundwork can remain behind opt-in entry points until its user-facing companion lands.

Each PR should include targeted tests from the catalog, documentation for changed semantics, and fixture-based evidence. Run type-check/lint/unit coverage/build/size via npm run ci, browser tests through relevant existing projects, visual comparison for UI, Lighthouse where applicable. Use existing Conventional Commits, Release Please and repository workflow. Preserve demo, routes, exports and existing regression tests. Avoid introducing features from subsequent milestones as prerequisites.

| PR | IDs | Small change and verification |
| --- | --- | --- |
| [01 ✓](https://github.com/AtaCanYmc/WhoDisGit/pull/72) | F01 | Add confidence predicate and counter discrepancy fixtures. Show impossible absence and lower bounds correctly in network figure/lists and legacy baseline diff. |
| [02 ✓](https://github.com/AtaCanYmc/WhoDisGit/pull/73) | F01 | Normalize optional numbers/booleans/dates, avoid creation-year fallback to updated date, update raw/report nulls and test row export compatibility. |
| [03 ✓](https://github.com/AtaCanYmc/WhoDisGit/pull/74) | F02 | Extract shared session request accounting from client/budget; fixture concurrent consumers, resets, primary/secondary budgets and abort. |
| [04 ✓](https://github.com/AtaCanYmc/WhoDisGit/pull/75) | F02 | Add opt-in lazy dataset loader for selected repos, isolated result state and stale-request protection; verify existing analysis unchanged. |
| [05 ◐](https://github.com/AtaCanYmc/WhoDisGit/pull/76) | F04,S01 | Close outstanding manual device/screen-reader/card usability checks, fix reproducible regressions in small follow-up commits; record device/browser evidence. |
| [06 ✓](https://github.com/AtaCanYmc/WhoDisGit/pull/77) | F03 | Implement IndexedDB schema adapter with version upgrade and idempotent transaction tests. Keep current baseline path active. |
| [07 ✓](https://github.com/AtaCanYmc/WhoDisGit/pull/78) | F03 | Implement legacy/v2 migration and history version import/export including conflicting IDs, malformed data, quota and atomic rollback fixtures. |
| [08 ✓](https://github.com/AtaCanYmc/WhoDisGit/pull/79) | F03,A01 | Integrate history consent and capture lifecycle, add local data deletion across stores; test disabled storage, demo and multi-tab. |
| [09 ✓](https://github.com/AtaCanYmc/WhoDisGit/pull/82) | A01 | Add history management list, pinned baseline, retention and account/date deletion; keyboard/mobile and back-link regressions. |
| [10 ✓](https://github.com/AtaCanYmc/WhoDisGit/pull/84) | A02 | Implement verified two-boundary follower and following deltas, observed interval semantics, timeline/list rendering. |
| [11 ✓](https://github.com/AtaCanYmc/WhoDisGit/pull/85) | A03 | Capture and compare per-repository counts/inventory by stable ID, test renamed/deleted repos and partial. |
| [12 ✓](https://github.com/AtaCanYmc/WhoDisGit/pull/86) | A04 | Add date selector, comparable daily/weekly/monthly series, gap/zero-denominator cases; accessible chart table. |
| [13 ✓](https://github.com/AtaCanYmc/WhoDisGit/pull/87) | B01 | Extend existing Profile to overview with dated counts, growth links and uncertainty, retain existing route. |
| [14 ✓](https://github.com/AtaCanYmc/WhoDisGit/pull/89) | B02,B03 | Add public checklist/badges and explicit ranking selectors, validate partial and optional fields. |
| [15 ✓](https://github.com/AtaCanYmc/WhoDisGit/pull/90) | R02 | Add selected-repo README/license evidence requests, parser boundaries and safe UI; test unavailable/hostile content. |
| [16 ✓](https://github.com/AtaCanYmc/WhoDisGit/pull/94) | R01 | Add maintenance/health rubric, configurable stale threshold and evidence detail; pure rubric tests. |
| [17 ✓](https://github.com/AtaCanYmc/WhoDisGit/pull/96) | D01 | Extend hash route and comparison session loader with one shared budget, independent error/cancel results and route tests. |
| [18 ✓](https://github.com/AtaCanYmc/WhoDisGit/pull/97) | D01 | Build side-by-side metrics table, repo/language comparisons, responsive view and link copying; test same subject and missing inputs. |
| 19 | C02 | Add watchlist storage, add/remove and last-observation status, manual refresh; no new background work. |
| 20 | S02 | Introduce versioned report projection with reusable export escaping/selection and compatibility fixture tests. |
| 21 | S02 | Add report preview, standalone HTML and print-to-PDF flow with source dates, pagination and offline tests. |
| 22 | G01 | Spike allowlisted query, public visibility, token scope/browser CORS and GraphQL cost; proceed only if read-only authenticated path and fallback pass. |
| 23 | B04,G07 | Add bounded public event adapter and timeline/category counts; test cursor/feed limits and delays. |
| 24 | B04 | Add authenticated calendar data and accessible heatmap if PR22 passes; preserve consent-gated image fallback. |
| 25 | B05 | Add optional languages per chosen repo, byte distribution and dated evolution using observation schema. |
| 26 | A05 | Add foreground due reminders / explicit schedule consent and collection with current budget, resume/missed behaviour tests. |
| 27 | R03 | Add stats adapter and activity chart, bounded 202 retry and 204/error tests. |
| 28 | R03,G05 | Add issue/PR and contributor detail with separate pagination and observed durations. |
| 29 | R04 | Add selected repository comparison, matching metric semantics and null cases. |
| 30 | R05 | Add selected allowlisted manifest evidence, language/topics and optional SBOM read feasibility spike. |
| 31 | R06 | Add tracked-repository trend ranking from local history, compare only compatible intervals. |
| 32 | D02 | Align developer activity and growth comparisons, test incomplete date windows. |
| 33 | D03,S03 | Extend report projection for comparison/history, export fixtures and print review. |
| 34 | C01 | Add bounded neighbor-edge fetch and pure directed graph model; test sample limits and no inferred edge. |
| 35 | C01,C04 | Add graph subview with existing list parity, overlap/shared contribution insights on selected repos; measure large fixture performance. |
| 36 | G02 | Add explicit bounded GitHub search with independent resource limits, pagination and incomplete indicator. |
| 37 | G04 | Add public organization route, repo/member evidence and coverage tests. |
| 38 | G06 | Add portfolio section selection and local report preview using existing templates. |
| 39 | B06 | Prototype score rubric with coverage and sensitivity tests; review whether it measures useful evidence fairly before exposing. |
| 40 | C03,G03 | Prototype bounded degree/clustering and topic similarity, seeded fixture and usefulness study; split production graph/community and recommendations if approved. |
| 41 | G08 | Prototype robust delta threshold using observation intervals; false-positive and sparse data fixtures. |
| 42 | G09 | Prototype deterministic local summaries; evaluate optional external provider only under separate privacy/consent decision. Test injection and redaction. |

## Implementation progress

- PR01 complete locally. Strict count confidence, raw provenance, conservative legacy baseline handling, 356 tests and full CI passed. Browser verification remains pending.

- PR02 complete locally. Missing optional facts remain unknown, repository years use creation date only, and existing export columns preserve null vs zero/false. 359 tests and CI passed.

- PR03 complete locally. Session attempt reservations, separate search/core counters, expiry, retries and secondary-limit pause tested.

- PR04 complete locally. Explicit selected-repository dialog, same session quota, cancellation, independent failure/retry and focus restoration; 365 unit/integration tests, browser matrix 274 passed/11 skipped, new dialog 5/5 passed after contrast correction.

- PR05 automated verification passed: 274 browser checks with 11 conditional skips, 5 new dialog checks and 30 visual comparisons against the original checkout. Manual real-device, physical screen-reader and five-person card usability checks remain open because devices/participants were unavailable. Work on independent storage tasks continues.

- PR06 complete locally. Versioned native IndexedDB schema, atomic writes/clear, idempotent retries, concurrent connections and quota/constraint rollback; 371 tests and CI passed. A dev-only IndexedDB test implementation exercises transactions.

- PR07 complete locally. History v1 file validation and atomic merge, baseline migration with isolated unknown-owner keys, v2 compatibility and UTF-8 limits; 403 tests and CI passed.

- PR08 complete locally. Explicit opt-in observation capture, legacy import atomicity, history export/re-import, bounded capacity and delete-all across stores. Native IndexedDB history workflow passed in all five browser projects; 284 browser checks passed with 11 conditional skips, and final CI passed 412 unit/integration tests. History browsing, baseline selection and per-date deletion remain PR09 (P1).
- PR09 complete locally. Observation list in Changes with pinned baseline, deletion by date, newest-N retention and whole-account deletion, and an account list in Settings. A capture copies the fixed baseline only for a new account, so deleted observations stay deleted. 425 unit/integration tests, 289 browser checks passed. The first JavaScript file is at 102.0 of 105 KB, mostly from the texts of five languages, which are all loaded at the start. The next entry solves this.
- Language loading, inserted between PR09 and PR10: only the active language is loaded. First JavaScript 82.7 KB with Turkish, up to 89.1 KB with another language. 425 unit/integration tests and 309 browser checks passed.
- PR10 complete locally. Changes view compares the baseline with the newest observation and each observation with the next one, for followers and followed accounts. Unverified lists give unknown. 435 unit/integration tests and 314 browser checks passed. Also fixed a lost keyboard focus after deleting observations (PR09). Choosing any two dates and growth remain PR12 (A04).
- PR11 complete locally. Repositories are matched by ID between observations: net star and fork changes, new, renamed and no longer listed. 440 unit/integration tests and 314 browser checks passed. The results file is at 14.4 of 15 KB, so PR12 should load the history view separately.
- PR12 complete locally. Any two observations can be compared. Growth by UTC day, week and month as chart and table, with gaps and without percentages from zero. The history view is a file of its own (6.4 KB), so the results went from 14.4 to 11.5 KB. 448 unit/integration tests and 314 browser checks passed.
- PR13 complete locally. The Profile view starts with the main counts, their date and links to the details. With a saved observation it shows the change since the baseline, or since the oldest one. 451 unit/integration tests and 314 browser checks passed.
- Texts of results, inserted between PR13 and PR14: they load with the first result. First JavaScript 81.0 KB, another language about 4.3 KB, texts of results about 3 KB. Limits lowered to 94 and 20 KB.
- PR14 complete locally. Ranking by stars, forks or last push with ties, scope and a note for missing values. Fields that GitHub did not send are unknown and not empty. 460 unit/integration tests and 324 browser checks passed. This closes M3.
- PR15 complete locally. Two requests for one selected repository after a click, with five requests in reserve. Missing, unrecognized and unreadable files are told apart, and README text is neither cached nor shown. The details dialog loads separately. 470 unit/integration tests and 324 browser checks passed.
- PR16 complete locally. Rubric version 1 in `domain/repositoryHealth`: four equally weighted checks, a push threshold of 90, 180 or 365 days, and no total while a check is unknown. Archived, empty and never pushed repositories are named. README counts now skip HTML blocks. 477 unit/integration tests and 324 browser checks passed. This closes M4.
- PR17 complete locally. `#compare/a/b` opens a comparison that loads separately. Both sides share the client and quota of the session and settle on their own. Follower lists are not read. The page shows basic counts and is not linked yet; PR18 adds the paired table and the entry points. 494 unit/integration tests and 334 browser checks passed.
- PR18 complete locally. Two tables pair the same measures and the primary languages. Shares need a complete list, lower bounds are marked, and a missing side is unknown. The same account on both sides is named and no longer splits the quota. D01 is complete. 498 unit/integration tests and 339 browser checks passed.
- Review branch rebased onto released 1.5.0. Final Lighthouse gates passed; 28 of 30 visual comparisons matched, with the two intended Settings differences inspected for desktop and phone.

## Milestone release checkpoints

M0 closes PR01–05; M1 closes PR06–09; M2 closes PR10–12; M3 closes PR13–14; M4 closes PR15–16; M5 closes PR17–19; M6 closes PR20–21; M7 closes PR22–26; M8 closes PR27–33; M9 closes PR34–38; M10 consists of independent experimental PR39–42. Optional GraphQL failure can defer native calendar and dependent comparison instead of blocking public event and language features. P3 prototypes are individually reviewable and depend on validated input datasets.

## Verification recorded before planning

Current checkout `29c51f7`, Vitest 353/353 across 18 files passed. No application source changes are part of this planning exercise. Desktop Playwright could not start its preview server because the sandbox denied port 4179; public deployment was unavailable to audit tools; verify deployed version, desktop/phone navigation and a small anonymous analysis before the first implementation release. Existing historical UI approvals and open manual checks are documented in DESIGN_ROADMAP.md, and do not certify the new work.

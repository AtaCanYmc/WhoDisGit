# Architecture

WhoDisGit is a static React single-page application. It has no backend: the browser calls `https://api.github.com` directly and keeps preferences and snapshots in `localStorage`. Hosting is GitHub Pages, which cannot run server code or set custom headers.

This page describes the actual source layers and includes ten diagrams verified against version 1.3.0 at commit `c0119ea`. Version 1.4.0 changed no layer. Canonical repository document: [docs/ARCHITECTURE.md](https://github.com/AtaCanYmc/WhoDisGit/blob/main/docs/ARCHITECTURE.md).

## Layers and ownership

| Layer | Responsibility | Rules enforced by ESLint |
| :--- | :--- | :--- |
| `src/domain` | Pure calculations: relationships, dataset completeness, analytics, conjunction geometry, snapshots | No React, no network, no storage, no imports of UI or services |
| `src/services/github` | Transport, request budget, pagination, response parsing, error classification | No React, no UI imports |
| `src/storage` | Browser storage reads and writes that never throw, preference and snapshot stores | No React, no UI imports |
| `src/shared` | Reusable components and hooks, `security` URL and redaction helpers, `export` serializers | `security` and `export` do not use React |
| `src/features` | UI and hooks for one capability: analysis, landing, demo, network, accounts, history, repositories, profile, settings | No direct `fetch` or `localStorage`, no direct browser storage globals |
| `src/app` | Composition, routing, deep links, page shell, error boundary | No direct `fetch` or `localStorage` |
| `src/i18n` | Typed translation record for five locales | Used by UI and sanitizers |
| `src/types` | Shared API and UI types | Re-exports the `Language` type |
| `src/test` | MSW fake GitHub handlers and test setup | Never contacts the network |

`eslint.config.js` forbids `fetch`, `localStorage` and `sessionStorage` in `src/app`, `src/features` and `src/shared/components`. It forbids React and UI imports in domain, services, storage, `shared/security` and `shared/export`. `no-console` and `any` are errors in source.

## Diagram 1: High-level system

```mermaid
flowchart TD
  User["Browser user"] --> UI["React app: app, features, shared components"]
  UI --> Domain["domain: relationships, dataset, analytics, conjunction, snapshots"]
  UI --> Services["services/github: client, analyzeProfile, pagination, budget, schema"]
  Services --> Domain
  UI --> Storage["storage: preferences, snapshotStore, browserStorage"]
  Storage --> Domain
  UI --> Shared["shared: export and security helpers"]
  Shared --> Domain
  Services -->|HTTPS GET| API["https://api.github.com"]
  Storage -->|whodisgit keys| Local["Browser localStorage"]
  UI -->|only after consent| Chart["ghchart.rshah.org"]
  UI -->|avatar images| Avatars["githubusercontent.com"]
```

All API traffic is `GET` to `https://api.github.com`. The contribution chart is the only third-party destination and loads only after an explicit action. Real avatars load from GitHub image hosts; the demo draws avatars locally.

## Diagram 2: Application initialization

```mermaid
flowchart TD
  HTML["index.html and public theme-init.js in head"] --> Theme["Apply saved or system theme before first paint"]
  HTML --> Main["src/main.tsx"]
  Main --> Scrub{"Credential query parameters in URL?"}
  Scrub -->|Yes| Remove["Strip pat, token, access_token unread and queue notice"]
  Scrub -->|No| Purge{"Legacy whodisgit_pat key present?"}
  Remove --> Purge
  Purge -->|Yes| Delete["Delete key and queue notice"]
  Purge -->|No| Render["Render App and Dashboard"]
  Delete --> Render
  Render --> Pref["usePreferences: load theme choice and language"]
  Pref --> Route{"parseRoute reads hash and query"}
  Route -->|home| Landing["Landing page"]
  Route -->|demo hash| Demo["showDemo with fictional analysis"]
  Route -->|profile hash or username query| Real["Start analysis on load"]
  Landing --> Settings["Settings dialog: theme, language, local data"]
```

Two cleanup actions run before React renders: `scrubCredentialUrl` removes `pat`, `token` and `access_token` from the address bar and history without reading them, and `purgeLegacyToken` deletes any old `whodisgit_pat` key. Both produce startup notices.

## Diagram 3: Profile analysis sequence

```mermaid
sequenceDiagram
  actor U as User
  participant D as Dashboard
  participant UA as useAnalysis
  participant C as GithubClient
  participant API as api.github.com
  participant ST as storage and snapshots
  U->>D: Submit username and optional token
  D->>UA: run(login, token)
  UA->>UA: Abort previous controller
  UA->>C: Create or reuse client for this token
  UA->>C: GET /users/{username}
  C->>API: Request with headers and abort signal
  API-->>C: Profile JSON and rate limit headers
  C-->>UA: Parsed profile
  UA->>UA: planRequests(expected counts, remaining quota)
  par Followers
    UA->>C: fetchAllPages /followers
  and Following
    UA->>C: fetchAllPages /following
  and Repositories
    UA->>C: fetchAllPages /repos?type=owner&sort=updated
  end
  C-->>UA: Paged results with reachedEnd and errors
  UA->>ST: compareWithBaseline(analysis)
  ST-->>UA: diff or first-baseline status
  UA-->>D: success state with analysis, history, isDemo false
  D->>U: Render workspace view
```

The profile request must succeed. If the profile fails, the analysis errors out. List failures after the profile produce partial datasets instead. A running analysis is aborted when a new run starts, when Cancel is pressed, when navigating home or when the component unmounts.

## Diagram 4: GitHub API request lifecycle

```mermaid
flowchart TD
  Call["client.get(pathOrUrl, signal)"] --> Resolve["resolveApiUrl: origin api.github.com only, no credentials in URL"]
  Resolve -->|Rejected| Invalid["Throw invalid_response"]
  Resolve --> Dedup{"Same URL already in flight?"}
  Dedup -->|Yes| Join["Increase consumer count, share promise and abort controller"]
  Dedup -->|No| Slot["Wait for one of 4 concurrent slots"]
  Slot --> Headers["Build headers: Accept, API version, optional Bearer, If-None-Match"]
  Headers --> Fetch["fetch with credentials omit, referrerPolicy no-referrer, 30 s timeout"]
  Fetch -->|Abort signal| Abort["Reject AbortError"]
  Fetch -->|Network failure| Classify["toApiError classifies kind, status and reset time"]
  Fetch -->|Response| Status{"HTTP status"}
  Status -->|304 with cached entry| CacheHit["Reuse cached data and links"]
  Status -->|2xx| Parse["Parse JSON and Link header"]
  Parse --> Cache["Store response and ETag, max 300 entries"]
  Cache --> Done["Return ApiResponse"]
  CacheHit --> Done
  Status -->|Other| Classify
  Classify --> Retryable{"Retryable kind?"}
  Retryable -->|No| Fail["Throw GithubApiError"]
  Retryable -->|Yes| Attempts{"Attempt number below 3?"}
  Attempts -->|No| Fail
  Attempts -->|Secondary limit at most 60 s| Pause["Pause client, notify wait listener, sleep abortably"]
  Attempts -->|Server or network| Backoff["Full jitter backoff, sleep abortably"]
  Pause --> Fetch
  Backoff --> Fetch
```

Notes:

- Each URL can have only one in-flight request. Additional consumers share it, and the network request aborts only when the last consumer cancels.
- `resolveApiUrl` resolves relative paths against `https://api.github.com` and rejects any other origin or embedded credentials, including URLs taken from `Link` headers.
- `If-None-Match` is sent when a cached ETag exists. Authenticated 304 responses do not count against GitHub's quota; anonymous ones still do.
- Error messages contain only a kind and status, never request headers or token values.

## Diagram 5: Pagination, budget and completeness

```mermaid
flowchart TD
  Quota["Profile response gives expected counts and remaining quota"] --> Plan["planRequests(expected, remaining)"]
  Plan --> Followers{"Followers pages fit quota?"}
  Plan --> Following{"Following pages fit quota?"}
  Plan --> Repos{"Repositories pages fit quota?"}
  Followers -->|Yes| AllowedF["Allow required pages plus one spare when quota remains"]
  Followers -->|No| SkipF["Allow 0 pages, dataset partial with budget_exceeded"]
  Following -->|Yes| AllowedG["Allow required pages plus one spare when quota remains"]
  Following -->|No| SkipG["Allow 0 pages, dataset partial with budget_exceeded"]
  Repos -->|Yes| AllowedR["Allow required pages plus one spare when quota remains"]
  Repos -->|No| PartialR["Allow remaining pages, repositories may be partial"]
  AllowedF --> Fetch["fetchAllPages with maxPages"]
  AllowedG --> Fetch
  AllowedR --> Fetch
  PartialR --> Fetch
  Fetch --> First["GET per_page=100 and page=1"]
  First --> HasLast{"Link last present and totalPages above 1?"}
  HasLast -->|Yes| Parallel["Fetch pages 2 through min(totalPages, maxPages) in parallel"]
  HasLast -->|No| Tail{"Tail has next link and page below maxPages?"}
  Parallel -->|Any failure| Siblings["Record first error and abort sibling requests"]
  Parallel --> Tail
  Siblings --> Tail
  Tail -->|Yes| Next["Follow next link"] --> Tail
  Tail -->|No| End["reachedEnd equals tail has no next link"]
  End --> Dedup["Deduplicate items by numeric id in page order"]
  Dedup --> Dataset["createDataset: complete only if reachedEnd and count within 5 percent tolerance"]
  Dataset --> Result["Complete or partial dataset with warnings"]
  Result --> UI["Partial data: relations unavailable, lower bounds, no snapshot, countdown if rate limited"]
```

Pagination ends when there is no `next` link, never by page length. A failure keeps pages already read and records an error. Repeated entries from lists changing mid-read are removed by numeric ID. Dataset warnings carry kinds `request_failed`, `budget_exceeded` or `count_mismatch`.

## Diagram 6: Relationship calculation

```mermaid
flowchart LR
  Followers["followers Dataset"] --> FollowersReady{"isComplete followers?"}
  Following["following Dataset"] --> FollowingReady{"isComplete following?"}
  Followers --> Intersect["intersection by numeric ID with login fallback"]
  Following --> Intersect
  Intersect --> Mutuals["mutuals list, mutualsComplete is both complete"]
  FollowersReady -->|Yes| Unfollow["difference following minus followers = You follow only"]
  FollowersReady -->|No| UnfollowNull["notFollowingBack = null, shown unavailable"]
  FollowingReady -->|Yes| Fans["difference followers minus following = Fans"]
  FollowingReady -->|No| FansNull["fans = null, shown unavailable"]
  Mutuals --> Result["Relationships"]
  Unfollow --> Result
  UnfollowNull --> Result
  Fans --> Result
  FansNull --> Result
```

Identity is the numeric GitHub ID. Login comparison, case-insensitive, is used only when one side lacks a valid positive ID. Set lookup is average O(1), so comparing `n` followers with `m` followed accounts is O(n + m) time and memory. Relationships are derived on every render and never stored.

## Diagram 7: Conjunction geometry and rendering

```mermaid
flowchart TD
  Counts["Counts: fans, mutual, following"] --> Totals["F equals fans plus mutual; G equals following plus mutual"]
  Totals --> Radii["a equals sqrt(F / pi); b equals sqrt(G / pi)"]
  Radii --> NoMutual{"mutual count is zero?"}
  NoMutual -->|Yes| DistanceApart["d equals 1.06 times sum of radii"]
  NoMutual -->|No| Bisect["40-step bisection in abs(a-b) to a+b using lensArea greater than mutual"]
  DistanceApart --> Outline["Scale outline to width 1000 and apply tilt"]
  Bisect --> Outline
  Outline --> Complete{"Both lists complete?"}
  Complete -->|No| Apart["layoutApart: two separate discs from expected counts"]
  Complete -->|Yes| Conj["layoutConjunction"]
  Conj --> PerMark["perMark equals ceil(total related accounts divided by 10000)"]
  PerMark --> Fill["fillRegion: concentric rows, golden angle, bisection gap, regular thinning"]
  Fill --> Paths["One SVG path per relation: ring, dot, dash"]
  Apart --> ApartMarks["Gray dots, dashed rim when incomplete, marks not selectable"]
  Paths --> Figure["NetworkFigure: highlight, selection, crosshairs, preview, zoom and pan"]
  ApartMarks --> Figure
  Figure --> List["AccountBrowser list and exports remain the accessible alternative"]
```

The full math, edge cases and interaction are documented in [Conjunction Visualization](Conjunction-Visualization.md). Geometry is pure code in `src/domain/conjunction.ts`; React only renders the computed plan.

## Diagram 8: Snapshot comparison

```mermaid
flowchart TD
  Analysis["Completed analysis"] --> HasBaseline{"Baseline exists for numeric user ID?"}
  HasBaseline -->|No| Create["createSnapshot: requires complete followers and following"]
  Create --> Save{"localStorage write succeeded?"}
  Save -->|Yes| Saved["baseline = saved, Changes view shows first baseline message"]
  Save -->|No| Failed["baseline = storage_failed, storage notice shown"]
  HasBaseline -->|Yes| Load["loadBaseline by userId, fallback to legacy login key"]
  Load --> Complete{"Current followers complete?"}
  Complete -->|No| Skipped["diff = null, baseline = skipped_partial"]
  Complete -->|Yes| Diff["diffSnapshot: new equals current minus baseline, lost equals baseline minus current"]
  Diff --> Verified["baselineVerified is true only when previous completeness is complete"]
  Verified --> Changes["Changes view lists new and lost followers with capture date and interval"]
  Changes --> Update["User may explicitly save this analysis as new baseline"]
  Update --> Save
```

Snapshots store identities only, never derived relationships. Legacy release 1.1 snapshots have completeness `unknown` and are never modified. A partial list never creates or is compared with a baseline.

## Diagram 9: Export generation

```mermaid
flowchart LR
  Rows["Visible filtered and sorted rows"] --> Columns["Column definitions: USER_COLUMNS or REPO_COLUMNS"]
  Columns --> Serialize["serialize(format)"]
  Serialize --> Clean["clean cell: redactCredentials on string values"]
  Clean --> CSV["CSV: guard formula starters, quote and double quotes"]
  Clean --> JSON["JSON: array of records, 2-space indent"]
  Clean --> NDJSON["NDJSON: one JSON record per line"]
  Clean --> MD["Markdown: escape cells, safe links only, omit metadata columns"]
  CSV --> Download["downloadText: Blob, temporary object URL, anchor click, revoke after 1 second"]
  JSON --> Download
  NDJSON --> Download
  MD --> Download
```

`exportRows` always takes the current visible rows and selected columns. Token-shaped text is masked in every format. CSV formula neutralization applies to strings starting with `=`, `+`, `-`, `@`, tab, carriage return or newline. Markdown links pass through `toSafeExternalUrl`. See [Data Exports](Data-Exports.md).

## Diagram 10: Deployment and release workflow

```mermaid
flowchart TD
  Push["Push or pull request to main"] --> CI["CI workflow: Node 22, 24 and 26, npm ci"]
  CI --> Job1["lint-and-build job"]
  CI --> Job2["e2e job"]
  Job1 --> TC["npm run type-check"]
  TC --> Lint["npm run lint"]
  Lint --> Unit["npm run test:coverage with thresholds"]
  Unit --> Build["npm run build with CSP and relative base"]
  Build --> Audit["npm audit --audit-level=high"]
  Audit --> DocLinks["Validate relative Markdown links"]
  Job2 --> Install["Install Chromium"]
  Install --> E2E["Playwright tests against fresh production preview on port 4179"]
  Push --> Deploy["Deploy to GitHub Pages workflow on main or master"]
  Deploy --> DBuild["Build job: npm ci, npm run build, upload Pages artifact"]
  DBuild --> DDeploy["Deploy job: github-pages environment, deploy-pages"]
  DDeploy --> Live["Live site on GitHub Pages"]
  Commit["Conventional Commit on main"] --> Release["Release Please workflow"]
  Release --> ReleasePR["Opens or updates release pull request and CHANGELOG"]
  ReleasePR --> Tag["Merging release PR creates version tag and GitHub release"]
  Tag --> MajorTag["Workflow force-updates floating major tag v1"]
```

CI jobs run independently on GitHub Actions. The `lint-and-build` job runs on Node 22, 24 and 26; `e2e` uses Node 24. `npm run ci` locally runs type-check, lint, coverage tests and build, and is also the pre-commit hook. Audit and documentation link checks run once on Node 24. Deployment runs on each push to `main` or `master`, with `pages` concurrency enabled. All third-party actions are pinned to full commit SHAs. Release Please uses `RELEASE_PLEASE_TOKEN` if provided, otherwise the repository `GITHUB_TOKEN`, with `contents: write`, `issues: write` and `pull-requests: write` permissions. A fine-grained `RELEASE_PLEASE_TOKEN` is required for release pull requests to trigger CI; `GITHUB_TOKEN`-authored pull request runs finish as `action_required` with no jobs. See [Deployment](Deployment.md) and [Release Process](Release-Process.md).

## Key architectural decisions

- **No TanStack Query.** One analysis is a coordinated sequence with shared quota, partial results and progress, not independent queries. The library would add a second cache next to the ETag cache without removing orchestration.
- **One API client per token.** ETag cache and quota belong to an identity, so a new token gets a new client.
- **Two TypeScript packages.** `@typescript/native` (TypeScript 7) provides `tsc`; `typescript` maps to the TypeScript 6 compatibility package that `typescript-eslint` still needs. Merge when typescript-eslint supports 7.
- **Snapshots hold only ID and login.** Public URLs are derived, which saves space and avoids trusting imported URL fields.
- **Address state in the hash.** GitHub Pages has no server-side routes, and browsers never send the fragment to the host, so usernames after `#` stay out of host logs.
- **Lazy result chunk.** `ResultView` is a separate chunk requested together with analysis data. `LoadErrorBoundary` handles a chunk failure without hiding the profile heading.

## Related pages

[Project Structure](Project-Structure.md) | [GitHub API Integration](GitHub-API-Integration.md) | [Domain Models](Domain-Models.md) | [State Management](State-Management.md) | [Storage and Snapshots](Storage-and-Snapshots.md) | [Routing and Deep Links](Routing-and-Deep-Links.md) | [Security](Security.md)

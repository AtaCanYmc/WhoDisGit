[← Back to Documentation Index](README.md) · [Root Repository](../README.md)

# Architecture

WhoDisGit is a static React application. It has no backend: the browser calls `https://api.github.com` directly and keeps its data in `localStorage`.

## Layers

```mermaid
flowchart TD
    app["app: shell, URL state"] --> features["features: landing, demo, analysis, profile, accounts, network, repositories, history, settings"]
    features --> services["services/github: API engine"]
    features --> storage["storage: localStorage access"]
    features --> shared["shared: components, hooks, security, export"]
    services --> domain["domain: datasets, relationships, snapshots, analytics"]
    storage --> domain
```

| Layer | Responsibility | Rule |
| :--- | :--- | :--- |
| `src/domain` | Pure calculations | No React, network or storage |
| `src/services/github` | Transport, pagination, budgets, response parsing | No React |
| `src/storage` | Validated reads and writes that never throw | No React |
| `src/shared` | Reusable components, hooks, URL safety, exports | `security` and `export` do not use React |
| `src/features` | UI and hooks for one capability | No direct `fetch` or `localStorage` |
| `src/app` | Composition, deep links, page shell | No direct `fetch` or `localStorage` |

ESLint enforces these rules in `eslint.config.js`.

## Analysis flow

1. `useAnalysis` aborts the running analysis, if any, and calls `analyzeProfile`.
2. `analyzeProfile` reads the profile, then `planRequests` divides the remaining quota between the lists.
3. `fetchAllPages` reads followers, following and repositories in parallel.
4. Each list becomes a `Dataset` with a status, counts, a timestamp and warnings.
5. `compareWithBaseline` compares followers with the stored snapshot, or stores the first one.
6. Components derive relationships and metrics from the datasets. Derived values are never stored.

## Addresses

`src/app/route.ts` reads and writes the part of the address after `#`: `#/octocat/changes` for a profile and `#demo/network` for the demo. The views are `network`, `changes`, `repositories` and `profile`. Browsers do not send this part to the server. Links with `?username=` or `?user=` still work. Opening another view does not repeat the analysis.

The geometry of the network figure is in `src/domain/conjunction.ts`. `layoutConjunction` needs both complete lists. Otherwise `layoutApart` draws two separate discs, so that an unknown overlap is never shown.

The result views are one separate file, `ResultView`, requested together with the data. `LoadErrorBoundary` explains what to do if it cannot be loaded.

## Data completeness

A `Dataset` is `complete` only if pagination reached the last page and the item count is close to the count on the profile. GitHub's counter can differ slightly, for example because of suspended accounts, so a shortfall of up to 5% is accepted and reported as a warning. That tolerance is a heuristic.

| Result | Needs | Otherwise |
| :--- | :--- | :--- |
| Not following back | Complete followers | Shown as unavailable |
| Fans | Complete following | Shown as unavailable |
| Mutuals | Nothing. Every listed match is real. | Count shown as `≥` |
| Stars and forks | Complete repositories | Total shown as `≥` |
| Snapshot | Complete followers and following | Not stored |
| Lost and new followers | Complete followers | Not compared |

## Identity and complexity

People are matched by numeric GitHub ID. Logins can change and can be reused by someone else, so they are compared, ignoring case, only when one side has no ID.

A set lookup is O(1) on average. Comparing n followers with m followed accounts is O(n + m) in time and memory.

## Decisions

**No TanStack Query.** One analysis is a sequence with a shared quota, partial results and progress, not a set of independent queries. The library would add a second cache next to the ETag cache without removing the orchestration code. This should be reviewed when several views load data independently.

**One API client per token.** The ETag cache and quota belong to an identity, so a new token gets a new client.

**TypeScript in two versions.** `@typescript/native` (TypeScript 7) provides `tsc`. `typescript` points to the TypeScript 6 compatibility package, because `typescript-eslint` does not support version 7 yet. Once it does, a single `typescript` dependency is enough.

**Snapshots hold only ID and login.** Profile and avatar URLs are derived from them. This saves space and leaves no imported URLs to trust.

See also [API integration](API_INTEGRATION.md), [Storage](STORAGE.md) and [Testing](TESTING.md).

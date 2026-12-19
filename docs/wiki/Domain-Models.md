# Domain Models

The domain layer is pure TypeScript in `src/domain`. It has no React, network or storage imports. This page describes the actual types and the invariants they protect. Source files are linked where useful.

## Shared API types

Defined in `src/types/github.ts` and parsed in `src/services/github/schema.ts`:

| Type | Fields kept |
| :--- | :--- |
| `GithubUser` | `id`, `login`, `avatar_url`, `html_url`, optional `name`, `bio`, `location`, `company`, `blog`, `followers`, `following`, `public_repos`, `public_gists`, `created_at`, `hireable` |
| `GithubSimpleUser` | `id`, `login`, `avatar_url`, `html_url` |
| `GithubRepo` | `id`, `name`, optional `full_name`, `description`, `html_url`, `stargazers_count`, `forks_count`, `language`, `fork`, `archived`, `created_at`, `updated_at` |
| `RepoSortOption` | `stars`, `forks`, `updated`, `name` |
| `ExportFormat` | `csv`, `json`, `md`, `ndjson` |
| `ThemeMode` | `dark`, `light` |
| `ThemeChoice` | `system`, `dark`, `light` |
| `Language` | Re-exported from `src/i18n/translations.ts`: `tr`, `en`, `es`, `de`, `fr` |

Parsers throw `GithubApiError('invalid_response')` for malformed shapes instead of passing unvalidated data into the app. Missing optional values are normalized to null, undefined or zero only where documented (for example `forks_count` defaults to 0 in parsed repositories, `public_gists` defaults to 0).

## Dataset and completeness

Source: `src/domain/dataset.ts`.

```ts
interface Dataset<T> {
  items: T[];
  status: 'complete' | 'partial';
  fetchedCount: number;
  expectedCount: number | null;
  collectedAt: string;
  warnings: DatasetWarning[];
}

type DatasetWarning =
  | { kind: 'request_failed'; reason: string }
  | { kind: 'budget_exceeded'; requiredRequests: number; availableRequests: number | null }
  | { kind: 'count_mismatch'; expected: number; fetched: number };
```

`createDataset` starts `complete` only when `reachedEnd` is true. If `reachedEnd` is true and `expectedCount` differs from fetched count, a `count_mismatch` warning is added. A shortfall greater than `ceil(expectedCount * 0.05)` makes the dataset partial. A surplus of items is accepted as complete because accounts can grow during a run.

`COUNT_TOLERANCE = 0.05` is a heuristic for GitHub counter drift such as suspended accounts. It is not a guarantee. `isComplete(dataset)` checks only `status === 'complete'`.

## Identity and relationships

Source: `src/domain/relationships.ts`.

```ts
type Identity = Pick<GithubSimpleUser, 'id' | 'login'>;

interface Relationships {
  notFollowingBack: GithubSimpleUser[] | null;
  fans: GithubSimpleUser[] | null;
  mutuals: GithubSimpleUser[];
  mutualsComplete: boolean;
}
```

Matching rules in `createIdentityMatcher`:

- A user has a stable ID when `id` is a positive safe integer.
- When both sides have stable IDs, match by ID only. A reused login does not match a different account.
- When either side lacks an ID, compare lowercased logins. A login in the target set without an ID is also matched by login for users with IDs.

`difference(a, b)` returns users in `a` not in `b`. `intersection(a, b)` returns users in `a` present in `b`. `computeRelationships` rules:

| Field | Rule | Null when |
| :--- | :--- | :--- |
| `notFollowingBack` | Following minus Followers | Followers list is partial |
| `fans` | Followers minus Following | Following list is partial |
| `mutuals` | Intersection of both loaded lists | Never null; empty array if none |
| `mutualsComplete` | Both lists complete | False when either list is partial |

`null` means the answer cannot be known and must never be rendered as zero. `filterAndSortUsers(users, search, order)` filters case-insensitively by login and sorts without mutating the input.

## Repository analytics

Source: `src/domain/analytics.ts`.

```ts
interface RepoMetrics {
  totalStars: number;
  totalForks: number;
  sources: number;
  forked: number;
  topLanguage: { language: string; count: number } | null;
}
```

Calculations:

- `totalStars`: sum of `stargazers_count`.
- `totalForks`: sum of `forks_count`, missing treated as 0.
- `forked`: count of items where `fork` is true.
- `sources`: loaded count minus forked count.
- `topLanguage`: most frequent non-null `language`, with first-seen tie break; null when no language exists.

`availableYears` collects creation years descending, using `created_at`, falling back to `updated_at`. `filterAndSortRepos` filters by search across name and description, minimum stars and creation year, then sorts by stars descending, forks descending, updated descending or name ascending. The sort mutates a new filtered array, not the input dataset.

When repository data is partial, totals are lower bounds and the Profile view reports primary language as unknown.

## Snapshots

Source: `src/domain/snapshots.ts`.

```ts
interface NetworkSnapshot {
  version: 2;
  userId: number | null; // null only for legacy baselines
  login: string;
  capturedAt: string;
  completeness: 'complete' | 'unknown';
  followers: Identity[];
  following: Identity[];
}

interface SnapshotDiff {
  previousCapturedAt: string;
  newFollowers: GithubSimpleUser[];
  lostFollowers: GithubSimpleUser[];
  baselineVerified: boolean;
}
```

Rules:

- `createSnapshot` returns null unless both followers and following are complete.
- Snapshot entries hold only `id` and `login`; public URLs are derived by `toSimpleUser`.
- `diffSnapshot` returns null unless current followers are complete.
- `baselineVerified` is true only when the previous snapshot had completeness `complete`.
- `parseSnapshot` validates version, login, optional positive user ID, completeness, ISO timestamp and identity arrays, and copies only known fields.
- `isValidLogin` accepts `[a-z0-9][a-z0-9_-]{0,99}` case-insensitively, allowing legacy or enterprise logins with doubled or trailing hyphens and underscore shortcodes.
- `parseIdentities` accepts a missing/invalid ID as 0, because real legacy data may have no ID, and matching falls back to login.
- `parseSnapshotFile` enforces file format `whodisgit-snapshots`, version 2, nonempty snapshot array, all entries valid and user IDs present. One invalid entry rejects the entire file.
- `MAX_IMPORT_BYTES` is 20 MB.

## Conjunction geometry

Source: `src/domain/conjunction.ts`.

```ts
type Region = 'fans' | 'mutual' | 'following';

interface ConjunctionPlan {
  width: number;
  height: number;
  followers: Disc;
  following: Disc;
  perMark: number;
  regions: Record<Region, MarkGroup>;
}

interface ApartPlan {
  width: number;
  height: number;
  followers: Disc;
  following: Disc;
  perMark: number;
  marks: Record<'followers' | 'following', MarkGroup>;
}
```

- `layoutConjunction(counts, tilt)` returns null when total follower and following counts are zero. It computes area-proportional radii, solves center distance by 40-step bisection against exact `lensArea`, scales width to `CONJUNCTION_WIDTH = 1000` and fills regions.
- `layoutApart(counts)` draws separate discs for incomplete data, sized from expected or loaded counts.
- `MAX_MARKS = 10_000`. Above that, `perMark = ceil(total / 10000)`. A nonempty region always gets at least one mark.
- `startApart(plan)` returns starting translation and scale for the comparison animation, or null when there are no mutuals.
- `nearestMark(plan, x, y, reach)` returns the closest mark within squared reach across regions.

Full math is in [Conjunction Visualization](Conjunction-Visualization.md).

## Analysis state types

`src/services/github/analyzeProfile.ts` defines:

```ts
interface Analysis {
  profile: GithubUser;
  followers: Dataset<GithubSimpleUser>;
  following: Dataset<GithubSimpleUser>;
  repos: Dataset<GithubRepo>;
  rateLimitResetAt: number | null;
}
```

`AnalysisProgress` is a discriminated union: `{ stage: 'profile' }` or `{ stage: 'lists', pages, expected, waitingMs }`.

`src/features/analysis/useAnalysis.ts` defines `AnalysisState` as a discriminated union: `idle`, `loading`, `error`, `success`. `AnalysisError` carries `kind`, `status` and `resetAt` only, never request data.

## Serialization types

`src/shared/export/formats.ts` defines `Column<T>` with header, key, value accessor, link flag and Markdown omission flag. `serialize` supports four output formats; `csvCell` and `markdownCell` enforce safety rules. See [Data Exports](Data-Exports.md).

## Related pages

[Architecture](Architecture.md) | [GitHub API Integration](GitHub-API-Integration.md) | [Storage and Snapshots](Storage-and-Snapshots.md) | [State Management](State-Management.md) | [Conjunction Visualization](Conjunction-Visualization.md)

# GitHub API Integration

All network calls to GitHub are `GET` requests sent by `src/services/github` to `https://api.github.com`. The client refuses any other origin, including URLs supplied by `Link` headers. Canonical repository document: [docs/API_INTEGRATION.md](https://github.com/AtaCanYmc/WhoDisGit/blob/main/docs/API_INTEGRATION.md).

## Endpoints

| Endpoint | Purpose | Expected count source |
| :--- | :--- | :--- |
| `/users/{username}` | Profile, display name, bio, counts, links | None |
| `/users/{login}/followers` | Accounts following the profile | `profile.followers` |
| `/users/{login}/following` | Accounts followed by the profile | `profile.following` |
| `/users/{login}/repos?type=owner&sort=updated` | Public repositories owned by the profile | `profile.public_repos` |
| `/repos/{owner}/{repo}` | Details of one repository, after a click | None |
| `/repos/{owner}/{repo}/readme`, `/repos/{owner}/{repo}/license` | README and license of that repository, after a further click | None |

The username is URI-encoded. Lists request `per_page=100` and start at `page=1`. A list with expected count zero costs no request.

## Request headers and fetch options

| Item | Value |
| :--- | :--- |
| `Accept` | `application/vnd.github+json` |
| `X-GitHub-Api-Version` | `2022-11-28` |
| `Authorization` | `Bearer {token}` only when a token is present |
| `If-None-Match` | Stored ETag, when a cached response exists |
| `credentials` | `omit` |
| `referrerPolicy` | `no-referrer` |
| Timeout | 30 seconds per attempt via `AbortController` |

No cookies or referrer are sent. One client is created per token; changing the token swaps the client so ETag cache and quota never cross identities.

## Response parsing

`schema.ts` copies only fields the app uses. Private or unknown fields from GitHub responses are not kept in application state, so they cannot reach exports or UI.

- `parseUser`: identity fields plus name, bio, location, company, blog, followers, following, public repos, gists, created date and hireable flag. Required fields throw `invalid_response` if wrong type.
- `parseSimpleUser`: id, login, avatar URL, profile URL.
- `parseRepo`: id, name, full name, description, URL, stars, forks, language, fork and archived flags, created and updated dates.
- `parseList`: requires an array and maps each item through the matching parser.

Malformed JSON, wrong field types and non-array list payloads produce `invalid_response` without retrying.

## Pagination

Pagination uses the `Link` header, never page length:

1. Request `per_page=100&page=1`.
2. Read `Link` `last` page number. When more than one page exists, request pages 2 through `min(totalPages, maxPages)` in parallel through the concurrency-limited client.
3. Follow `next` links from the tail while present and page count is below `maxPages`. This covers lists that grew mid-read and endpoints that omit `last`.
4. If any parallel page fails, record the first `GithubApiError`, abort sibling requests and keep pages already read.
5. Deduplicate by numeric `id` in page order, because entries shift between pages when a list changes during a read.
6. `reachedEnd` is true only when the tail response has no `next` link.

Parallel page fetches share the client's queue of at most 4 concurrent requests. User cancellation aborts siblings and rejects; a list error returns a partial `PagedResult` with `error`.

## Quota planning

Before loading lists, `planRequests` uses the remaining quota from the profile response headers:

- `requiredPages = ceil(expected / 100)` per dataset.
- Followers and following get their required pages only if the whole list fits. Otherwise they get 0 pages and a `budget_exceeded` warning, because an incomplete list cannot prove relationships.
- Repositories may be partial and receive whatever quota remains.
- When a dataset fits and quota still remains, one spare page is granted for growth since the profile was read.
- When GitHub does not report quota, allowed pages are unlimited for planning.

## Concurrency, retry and backoff

- Maximum 4 concurrent requests across one client.
- Identical in-flight URLs are deduplicated. Additional consumers share the promise, and only the last consumer cancelling aborts the network request.
- Up to 3 attempts per request.
- Server errors (5xx) and network failures retry with full jitter: random wait up to 500 ms after the first failure, up to 1,000 ms after the second.
- Secondary rate limits retry after the requested wait when it is at most 60 seconds and pause other requests in the client. Longer waits are not automatic.
- Requests are not retried for 404, 401, forbidden 403, primary rate limits or invalid responses.

## Error classification

`GithubApiError` carries only `kind`, `status` and optional `resetAt` Unix seconds. Its message contains no request data.

| Kind | Cause | Retried |
| :--- | :--- | :--- |
| `not_found` | 404 | No |
| `unauthorized` | 401 | No |
| `forbidden` | 403 without rate-limit signals | No |
| `rate_limited` | 403 or 429, no `Retry-After`, remaining quota 0 | No; UI shows countdown |
| `secondary_rate_limited` | 429, `Retry-After`, or secondary rate or abuse text | Yes within 60 s |
| `server` | 5xx | Yes |
| `network` | Fetch rejection, including timeout | Yes |
| `invalid_response` | Bad JSON, schema, list shape, unsafe URL or origin | No |
| `http` | Other non-OK statuses | No |

`Retry-After` accepts seconds or an HTTP date. Without a value, a secondary limit waits 60 seconds. A profile error ends the analysis. A list error keeps already-read pages, marks that dataset partial and records a warning.

## ETag cache

The client stores up to 300 responses with an ETag in memory per client. Repeated requests send `If-None-Match`; a 304 with a cached entry returns cached data and links. GitHub does not count authenticated 304 responses against the quota; anonymous 304 responses still count.

## Rate-limit headers

`parseRateLimit` reads `x-ratelimit-remaining` and `x-ratelimit-reset` as integers. The last observed quota is exposed through `client.rateLimit()`. The UI uses reset time for the countdown banner and remaining count for saved-quota messaging. See [Rate Limits](Rate-Limits.md).

## Deep link and raw mode parameters

| Parameter | Meaning |
| :--- | :--- |
| `username` or `user` | Analyze this login on load, Network view |
| `raw=1` or `raw=true` | Show the parsed result as JSON |
| `pat`, `token`, `access_token` | Removed unread from the address bar and history; never used |

In raw mode, `null` means a value cannot be known from collected data and datasets report completeness. The token is never included in raw output because API responses are not stored raw, only parsed public fields. See [Routing and Deep Links](Routing-and-Deep-Links.md).

## Other network destinations

Avatars in real results load from `*.githubusercontent.com`. The contribution chart loads from `ghchart.rshah.org` only after user consent. These are image requests outside `src/services/github`, constrained by the CSP `img-src` directive and not used for API data.

## Related pages

[Architecture](Architecture.md) | [Domain Models](Domain-Models.md) | [Rate Limits](Rate-Limits.md) | [Personal Access Tokens](Personal-Access-Tokens.md) | [Security](Security.md)

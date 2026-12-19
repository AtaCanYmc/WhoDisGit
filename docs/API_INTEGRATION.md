[← Back to Documentation Index](README.md) · [Root Repository](../README.md)

# GitHub API Integration

All requests are `GET` requests to `https://api.github.com`, made by `src/services/github`. The client refuses any other origin, including in `Link` headers.

## Endpoints

| Endpoint | Purpose |
| :--- | :--- |
| `/users/{username}` | Profile and expected list sizes |
| `/users/{login}/followers` | Followers |
| `/users/{login}/following` | Followed accounts |
| `/users/{login}/repos?type=owner&sort=updated` | Public repositories |
| `/repos/{owner}/{repo}` | Explicit single-repository details (default branch, last push and current counts) |
| `/repos/{owner}/{repo}/readme`, `/repos/{owner}/{repo}/license` | README and license of that repository, after a further click |

The last two are sent only while at least seven requests are left, so that five stay in reserve. Their responses are never kept in the ETag cache. The README text is dropped after its headings and code blocks are counted.

Lists use `per_page=100`. An expected count of zero costs no request.

## Headers

| Header | Value |
| :--- | :--- |
| `Accept` | `application/vnd.github+json` |
| `X-GitHub-Api-Version` | `2022-11-28` |
| `Authorization` | `Bearer {token}`, only when a token was entered |
| `If-None-Match` | Stored ETag, on repeated requests |

Requests omit cookies and the referrer.

## Pagination

The first response's `Link` header gives the number of pages. The remaining pages load in parallel, and the client then follows `next` links until none is left. Page length never decides where a list ends. Repeated entries, which appear when a list changes during the run, are removed by ID.

## Limits

| Setting | Value |
| :--- | :--- |
| Parallel requests | 4 |
| Attempts per request | 3 |
| Timeout per attempt | 30 seconds |
| Backoff | Random wait of up to 0.5 s, then 1 s |
| Longest automatic wait for a secondary limit | 60 seconds |
| Cached responses | 300, in memory only |

**Budget.** The session tracks core and search separately, reserves quota for each dispatched attempt (including retries), and does not increase an active window from out-of-order responses. Authenticated 304 responses release their reservation. Secondary-limit waits apply across session requests, and expired quota windows can be refreshed. Before loading lists, the client compares the required pages with `X-RateLimit-Remaining`. A follower or following list that cannot finish is skipped, because a partial one proves little and would use up the quota. Repositories may load partially.

**ETags.** GitHub does not count a `304` response against the quota when the request is authenticated. Anonymous requests still count.

## Errors

| Kind | Cause | Retried |
| :--- | :--- | :--- |
| `not_found` | 404 | No |
| `unauthorized` | 401 | No |
| `forbidden` | 403 without signs of a rate limit | No |
| `rate_limited` | 403 or 429 with no quota left | No. The interface shows a countdown. |
| `secondary_rate_limited` | 429, `Retry-After`, or a secondary limit message | Yes, after the requested wait |
| `server`, `network` | 5xx or a failed connection | Yes, with backoff |
| `invalid_response` | Unexpected content or origin | No |

A profile error ends the analysis. A list error keeps the pages already read and marks that dataset as partial.

## Deep links

| Parameter | Meaning |
| :--- | :--- |
| `username` (or `user`) | Analyze this account on load |
| `raw=1` | Show the result as JSON |

`pat`, `token` and `access_token` are removed from the address without being used.

In raw mode, `null` means that a value cannot be known from the collected data. The `datasets` object reports the completeness of each list.

# Rate Limits

WhoDisGit calls the GitHub REST API directly from the browser. GitHub limits requests per hour. The app plans around that limit before loading lists, retries only when safe, and shows a countdown when the quota is actually exhausted.

## Quotas

| Authentication | Limit | Notes |
| :--- | :--- | :--- |
| Anonymous | 60 requests per hour per IP | `304 Not Modified` still counts |
| Personal Access Token | 5,000 requests per hour | Authenticated `304` responses do not count |

One list page requests up to 100 accounts, so a profile with 250 followers takes at least 3 pages plus the profile request. GitHub may also apply secondary rate limits or ask clients to slow down.

## Planning before requests

A comparison of two profiles splits the quota with `sharePages`, see [Routing and Deep Links](Routing-and-Deep-Links.md).

`planRequests` in `src/services/github/budget.ts` splits quota estimated from the profile counts and the remaining quota reported in `x-ratelimit-remaining`.

- Each list's required pages are `ceil(expected / 100)`.
- Followers and following are all-or-nothing for planning: if the remaining quota cannot finish a list, that list is skipped and uses 0 requests. A partial follower list would not prove relationships and would waste quota.
- Repositories may load partially because a partial repository list is still useful as a lower bound.
- When quota allows, one spare page is granted to absorb growth since the profile was read.
- An expected count of zero costs no request, and the dataset is complete without fetching.

In the UI, budget-skipped lists are reported separately from a quota that was actually used up. The message tells you which list could not be loaded and that quota was saved for another list.

## Client limits

Constants in `src/services/github/client.ts`:

| Setting | Value |
| :--- | :--- |
| Parallel requests | 4 |
| Attempts per request | 3 |
| Timeout per attempt | 30 seconds |
| Backoff | Full jitter: random wait up to 500 ms on first retry, up to 1,000 ms on second |
| Longest automatic secondary-limit wait | 60 seconds |
| Cached responses | 300, in memory only |

Parallel limit applies across the client. Timeout and user cancellation abort the request. Identical in-flight URLs are deduplicated so two consumers share one request, and the network request aborts only when the last consumer cancels.

## Rate-limit responses

GitHub signals limits in more than one way. The client classifies them as follows:

| Condition | Error kind | Retried |
| :--- | :--- | :--- |
| 403 or 429 with no `Retry-After` and `x-ratelimit-remaining: 0` | `rate_limited` | No. UI shows reset countdown. |
| 429, or `Retry-After` header, or body mentions secondary rate limit or abuse detection | `secondary_rate_limited` | Yes, after the requested wait, up to 3 attempts total |
| 403 without rate-limit signals | `forbidden` | No |
| 5xx | `server` | Yes with jittered backoff, up to 3 attempts |
| Network failure | `network` | Yes with jittered backoff, up to 3 attempts |
| 404, 401, invalid response | Not retried | Analysis or list stops with the matching state |

`Retry-After` accepts either seconds or an HTTP date. When GitHub gives no value for a secondary limit, the client waits 60 seconds. A required wait longer than 60 seconds is not performed automatically; it is surfaced to the user.

While a secondary limit wait is active, the client pauses other requests in the same client and reports the wait to the progress panel. Cancelling still works because sleeps are abortable.

## ETag cache

Responses with an `ETag` are kept in an in-memory cache of up to 300 entries per client. A repeated request sends `If-None-Match`. A `304 Not Modified` response reuses cached data and links. The cache belongs to one token identity and is reused across analyses with the same token. With an authenticated request, a 304 does not consume quota. Anonymous 304 responses still count, so the cache mainly saves bandwidth and parsing without a token.

## What the user sees

- Progress shows page numbers for followers and following and a wait notice during a secondary limit pause.
- On a primary limit, a banner shows a live countdown to reset, a retry button and, when useful, a token field to switch to a higher quota immediately.
- If lists finished partially before a limit, the completeness notice lists which lists are partial and why.
- The saved-quota message appears when data was left out to stay within budget rather than because quota hit zero.

## Related pages

[Personal Access Tokens](Personal-Access-Tokens.md) | [GitHub API Integration](GitHub-API-Integration.md) | [Troubleshooting](Troubleshooting.md) | [Known Limitations](Known-Limitations.md)

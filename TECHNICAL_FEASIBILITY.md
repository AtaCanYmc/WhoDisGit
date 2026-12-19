# Technical feasibility

Companion to [feature catalog](FEATURE_LIST.md), [roadmap](ROADMAP.md), [architecture](ARCHITECTURE.md), [design](DESIGN_ROADMAP.md) and [implementation plan](IMPLEMENTATION_PLAN.md). The catalog's endpoint codes refer to this registry. GitHub.com public resources are the product scope. API examples are relative to `https://api.github.com`; existing client pins 2022-11-28, so additions require contract tests on that version before adoption. The documentation was researched against GitHub's REST and GraphQL references. Endpoint behavior with actual user tokens and CORS remains an implementation spike.

## Endpoint registry

All REST rows are read-only GET. Public resources generally require no token; where an optional fine-grained token is used, the listed read permission is the relevant endpoint permission for restricted resources. Do not request restricted resources. All list endpoints paginate via Link (up to 100 per page where supported). For `p(n)=ceil(n/100)`, cap unknown-size lists before requesting another page.

| Code | Endpoints and data | Anonymous / token permission | Cost, retention and limitations |
| --- | --- | --- | --- |
| U | `/users/{login}` public profile | Yes / public read | 1; current public counters and optional profile fields. No historical profile or skill. |
| N | `/users/{login}/followers`, `/users/{login}/following` | Yes / public read | p(followers)+p(following); mutable pagination, no timestamps or past edges. Capture locally. |
| R | `/users/{login}/repos?type=owner`, `/repos/{owner}/{repo}` | Yes / Metadata read | p(repos) or 1 per chosen repo. Current counters, archive flag, topics, pushed_at, license metadata. Public owned inventory only. |
| L | `/repos/{owner}/{repo}/languages` | Yes / Metadata read | 1 per chosen repo, current classified bytes; no per-user authorship or historical language mix. |
| H | `/repos/{owner}/{repo}/readme`, `/contents/{path}`, `/license` (same repo prefix), optional `/dependency-graph/sbom` | Public README/content yes / Contents read; license Metadata read; SBOM availability and Contents read to be tested | 1 each, selected repo only. Limit file bytes and supported manifest types. A missing/disabled graph differs from empty dependencies. Avoid additional permissions. |
| T | `/repos/{owner}/{repo}/stats/commit_activity`, `/stats/contributors`, `/stats/participation` | Yes / Metadata read | 1 each plus bounded retry on 202; 204/no data and large-repo limitations. Weekly statistics scoped to GitHub's calculation, not lifetime developer activity. |
| I | `/repos/{owner}/{repo}/issues?state=all`, `/pulls?state=all` | Yes / Issues read and Pull requests read as applicable | p(items) per list within explicit window and cap; issues include PR-shaped records, filter them out. Pulls provide merge date, issue close date isn't response time. |
| K | `/repos/{owner}/{repo}/contributors` | Yes / Metadata read | p(contributors); cached/limited identity association, default-branch contribution semantics, no complete cross-GitHub contribution graph. Include anonymous counts only when useful, no email persistence. |
| E | `/users/{login}/events/public`, selected `/repos/{owner}/{repo}/events` | Yes / public read | Bounded pages; recent event feed, potentially delayed, finite retention/result cap (check exact API-version behavior). Neither complete activity nor real-time. |
| G | `POST /graphql` allowlisted query only, `user(login:...){ contributionsCollection(from:...,to:...){ contributionCalendar{weeks{contributionDays{date contributionCount}}}}}` | No / authenticated public-read capability; validate fine-grained token applicability; classic public_repo scope includes writes, avoid requiring it if a narrower token works | Separate point quota, at most one year per collection window; restricted contributions and visibility depend on viewer. No mutation, no private fields requested. |
| S | `/search/users?q=...`, `/search/repositories?q=...` | Yes / public read | Separate search bucket, 10/min anonymous and 30/min authenticated for these endpoints; 1,000 returned results max per query, incomplete_results possible. |
| O | `/orgs/{org}`, `/orgs/{org}/repos?type=public`, `/orgs/{org}/public_members` | Yes / public read, Metadata read for repos | 1+p(repos)+p(visible members); private membership excluded. |
| Q | `/rate_limit` plus response headers | Yes / none | Use headers as authority, separate family counters. |
| local | Existing normalized results or history | Yes / none | No incremental requests, provenance and unknowns retained. |

References by endpoint family:

- [Users](https://docs.github.com/en/rest/users/users), [followers](https://docs.github.com/en/rest/users/followers), [repositories and languages](https://docs.github.com/en/rest/repos/repos).
- [Repository contents](https://docs.github.com/en/rest/repos/contents), [licenses](https://docs.github.com/en/rest/licenses/licenses), [SBOM](https://docs.github.com/en/rest/dependency-graph/sboms), [fine-grained permissions](https://docs.github.com/en/rest/authentication/permissions-required-for-fine-grained-personal-access-tokens).
- [Repository statistics](https://docs.github.com/en/rest/metrics/statistics), [issues](https://docs.github.com/en/rest/issues/issues), [pull requests](https://docs.github.com/en/rest/pulls/pulls), [starring](https://docs.github.com/en/rest/activity/starring).
- [Events](https://docs.github.com/en/rest/activity/events), [GraphQL users](https://docs.github.com/en/graphql/reference/users), [authentication](https://docs.github.com/en/graphql/guides/forming-calls-with-graphql), [GraphQL limits](https://docs.github.com/en/graphql/overview/rate-limits-and-query-limits-for-the-graphql-api).
- [Search](https://docs.github.com/en/rest/search/search), [organizations](https://docs.github.com/en/rest/orgs/orgs), [public members](https://docs.github.com/en/rest/orgs/members), [rate limits](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api), [pagination](https://docs.github.com/en/rest/using-the-rest-api/using-pagination-in-the-rest-api).

## Budget and scalability

REST core typically permits 60 requests/hour anonymously by IP and 5,000/hour authenticated by user; secondary throttles can apply independently. Search and GraphQL have separate limits. Current client uses concurrency 4, 300 memory cache entries, three attempts and max 60-second automatic secondary wait. Honor Retry-After, cancel and avoid repeated polling. One baseline analysis of 2,500 followers, 400 following and 120 repos costs approximately 1+25+4+2=32 requests before retries. Two such profiles exceed the anonymous limit; load sides independently, prompt for scope reduction or optional token. Zero counts can skip pages, but retain source provenance. Authenticated 304 can save primary quota; anonymous revalidation may count. See [GitHub best practices](https://docs.github.com/en/rest/using-the-rest-api/best-practices-for-using-the-rest-api).

For P1, enrich at most five selected repos per explicit action, reserve 5 core calls for retries and stop on exhaustion. For P2 graph, start with at most 20 chosen neighbors, one page each, explicit cap and sampled coverage, no second-degree crawling by default. Search starts with one page per submission and can page manually. A 100-repo language query would cost 100 additional calls, so use user-selected batches. Run expensive clustering, serialization or layout off main thread only if measured. Use set-based O(n+m) overlap and incremental charts with bounded points; keep virtualized lists.

## Observation and meaning

| Metric | Classification and definition | Collection constraint |
| --- | --- | --- |
| Followers, following, stars, forks | GitHub-reported aggregate; observed at fetch time | Historic observations require local capture. Lists may differ from counters. |
| New/lost follower and following membership | Set differences of ID lists, only with verified comparable boundaries | Change occurred between captures; no timestamp or reason. Opposite actions can cancel between observations. |
| Growth | Numeric delta between observed dates; percent = delta/earlier × 100 only if earlier > 0 | Show actual time interval. Daily/weekly/monthly select boundary observations and label missing/irregular periods; no interpolation. |
| Repository history | Current per-ID stars/forks and inventory, compare matched IDs | Distinguish totals changing from repo created/deleted/transferred; net counters cannot reconstruct gross events. Stargazer timestamps refer to surviving stargazers only; fork creation dates aren't full historical counts. |
| Primary language | Existing count of repos by their reported language | Different from bytes, time, proficiency and authored language; selected repo byte shares separately labeled. |
| Heatmap and activity | GitHub contributionsCollection counts as visible to current viewer, or recent observed event categories | Separate datasets; no inference from image pixels. GraphQL auth only, public feeds bounded. |
| Repo health | Proposed heuristic v1: four equally weighted checks (not archived/disabled, push within 180 days, README present, license detected), only with all applicable evidence; show checks and dates | Explicitly optional, archive/empty repos contextualized, no quality/security/maintenance guarantees. |
| Developer Score | Proposed experimental rubric: equal-weight public profile checklist completion, evidence coverage of selected repository health and visible activity consistency across observed calendar periods; test utility before fixing thresholds. Require all inputs and publish weights/version if released. | Heuristic about observable profile, not ability, employability or private work. No rankings across arbitrary incomplete populations. |
| Influence/communities | In/out degree and deterministic clustering on sampled observed edges; Jaccard shared neighbors only with complete sets or labeled observed sample | No global centrality or actual community membership claims. |
| Similarity/recommendations | Explainable Jaccard overlap of observed public topics/languages; minimum coverage required | Candidate search capped; no assumptions about preferences. |
| Trending/anomalies | Net star delta among tracked repos in same interval; anomaly = observed delta beyond a published robust threshold over at least 8 comparable observations | No global trending feed or claim of fraud; gaps suppress alerts. |

## Storage, privacy and collection by module

| Catalog IDs | Storage / collection | Privacy, dependencies and scaling |
| --- | --- | --- |
| F01–F04 | No new history until F03; validated migration | Existing memory PAT, GitHub-only requests, browser quota failures visible; no new dependencies. |
| A01–A05 | IndexedDB observations; manual or due foreground collection | ID/login relationships and counts are personal data even if public. Opt-in, per-profile retention and delete, no background token. A05 cannot collect reliably while browser closed. |
| B01–B03,B06 | Current facts and derived evidence; B06 versioned rubric only | No extra calls for public facts; avoid persistent biography or profile scoring unless explicitly exported. |
| B04,B05,G01,G07 | Bounded current calendar/events/language bytes in memory; optional captured series via A01 | Session token for G; third-party image remains opt-in until native equivalent; avoid collecting actor payloads/private contributions. |
| C01–C04 | Sampled edges in memory, watchlist IDs/labels local, A01 for history | No bulk graph persistence by default; disclose sampling, limits and public affiliation inference. |
| R01–R05,G05 | Selected repo evidence in memory; R06 uses A03 | Fetch only on demand, discard README/manifest contents after deriving evidence; do not execute arbitrary code or render untrusted HTML. |
| D01–D03,S01–S03,G06 | Session comparison and user-initiated files; A04 for growth | No uploads, opt-in inclusion of relationship names, safe HTML/CSV escaping, export timestamps and provenance. |
| G02–G04 | Search results/current organization public data in memory | Limit query detail; no monitoring, hidden membership or cross-user enrichment. |
| G08 | Local observed history | Minimum sample and uncertainty, avoid actionable claims about people. |
| G09 | Local summary initially; external provider separate decision | Potential sensitive transfer and prompt injection, no token reuse; no cloud service in initial architecture. |

Estimated history size: for 3,000 identities at approximately 50–100 UTF-8 bytes each plus overhead, a capture holds about 150–300 KB of relationship identities before IndexedDB overhead, or 4.5–9 MB for 30 daily observations. Repository metrics add ~100–200 bytes per repo per observation, actual size depends on serialization and browser. The initial implementation caps explicit history at 30 observations per subject and 25 MiB portable history data (5,000 records globally). It rejects over-capacity writes without evicting existing or pinned observations. Per-date cleanup and capture browsing are planned for PR09. Browser quota varies and persistence may be evicted; export provides user-controlled backups.

## Deferred or unsupported

- Guaranteed daily capture while browser closed would require a separately authorized scheduler and data/token handling. Service workers are event-driven and unreliable for exact schedules. Keep foreground schedule/reminders only.
- Current follower APIs provide no retroactive history or relationship timestamps. Stars/forks cannot be reconstructed exactly from current lists.
- Repository traffic requires privileged access and retains short windows (see [traffic API](https://docs.github.com/en/rest/metrics/traffic)); private activity, security alerts and comprehensive dependency vulnerabilities are outside public read-only scope.
- Static hash links share current queries; frozen reports are local files. Per-user dynamic social previews require server-side metadata and are deferred.

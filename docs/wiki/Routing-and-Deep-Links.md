# Routing and Deep Links

WhoDisGit is a single-page app on GitHub Pages, which has no server-side route rewrites. Views therefore live after the `#` fragment. Browsers do not send the fragment to the server, so the analyzed username and view stay out of host logs. Implementation: `src/app/route.ts`, `src/app/urlState.ts` and `Dashboard.tsx`.

## Routes

| Address | Meaning |
| :--- | :--- |
| `/` or `/#/` | Home (start page) |
| `#/{login}/network` | Profile workspace, Network view |
| `#/{login}/changes` | Profile workspace, Changes view |
| `#/{login}/repositories` | Profile workspace, Repositories view |
| `#/{login}/profile` | Profile workspace, Profile view |
| `#demo/network` | Fictional demo workspace, Network view |
| `#demo/changes` | Demo Changes view |
| `#demo/repositories` | Demo Repositories view |
| `#demo/profile` | Demo Profile view |
| `#compare/{login}/{login}` | Comparison of two profiles. A missing name can be entered on the page |
| `?username={login}` or `?user={login}` | Legacy deep link, analyzes login and opens Network view |
| `?raw=1` or `?raw=true` | Raw JSON result view |

Production examples:

- Live app: `https://atacanymc.com.tr/WhoDisGit/`
- Demo: `https://atacanymc.com.tr/WhoDisGit/#demo/network`

## Parsing rules

`parseRoute({ hash, search })`:

- Splits the hash after `#` by `/`.
- `demo` as the first segment returns a demo route with view defaulting to `network` if the second segment is not a valid view.
- `compare` as the first segment returns a comparison. Its names are URI-decoded, and a missing or malformed one is empty. `#/compare/network` with a slash is still the account named `compare`.
- Exactly `#/` returns home.
- An empty first segment with a non-empty second segment is a profile route. The login is URI-decoded; a malformed encoding returns home.
- View names are validated against `network`, `changes`, `repositories` and `profile`; unknown views fall back to `network`.
- With no hash route, `readUrlState(search)` checks `username`, then `user`. A non-empty value gives a Network profile route. Otherwise the route is home.

`routeHash(route)` encodes the login with `encodeURIComponent`. `pushRoute` updates history with `window.location.pathname + routeHash(route)` and intentionally drops the query string, so an old `?username=...` from a previous profile cannot linger next to a new hash route.

## Navigation behavior

- View links in the profile heading are hash anchors. Clicking them triggers route change and `popstate` handling. The same profile is not refetched when only the view changes; `Dashboard` checks whether the next route is a profile with a different login.
- Back and Forward update the route and either cancel to home, show the demo if entering from elsewhere, or load a different profile.
- Clicking the home logo cancels any running analysis and returns to the start page.
- Opening a deep link with a profile login starts the analysis immediately on load.
- Opening a demo link calls `showDemo` immediately with no network request and no storage writes.

## Comparison

`#compare/{login}/{login}` contains only the two names. Opening it reads both public profiles and their repository lists, but no follower lists. The start page and the heading of a result link here, and **Copy link** copies the address without any other part of the current one.

- Both sides use the client of the session, and so one quota. When the quota is small, it is split between the two repository lists, and what a short list does not need goes to the other one (`sharePages`).
- The split needs both sizes, so repositories are requested after both profiles were read, failed or were cancelled.
- When both names are the same account, the quota is not split, because equal requests are sent once. The page says so.
- Two tables show the same measures of both profiles: account and repository totals, and up to ten languages with the most repositories. A share is only shown for a complete list. An incomplete list gives lower bounds (`≥`), and `—` means unknown, also for a side without a result.
- Each side has its own result, error, **Cancel** and **Try again**. One side can fail while the other is shown.
- Entering a token sends nothing. It is used by the next request.

## Legacy query parameters

`readUrlState(search)` returns `{ username, raw }`:

- `username` or `user`: trimmed login used for legacy deep links.
- `raw`: true only for values `1` or `true`.

`raw=1` renders `RawView` instead of the normal shell. In raw mode, `null` means a value cannot be known from the collected data, and datasets include completeness information. The exit action removes the `raw` query parameter and returns to normal rendering.

`username` query links still work, but new routes use hash fragments. An old query link is visible to the host because it is sent as a normal query string; hash routes are not.

## Credential parameters

`stripCredentialParams` removes query parameters named `pat`, `token` or `access_token` case-insensitively. It runs in `main.tsx` before React renders and returns whether anything was found, so the UI shows a warning to revoke the token. The parameter value is never read or used.

## Deep link summary

| Link | Result |
| :--- | :--- |
| `?username=octocat` | Analyze `octocat`, Network view |
| `?user=octocat` | Same |
| `?username=octocat&raw=1` | Analysis state rendered as raw JSON |
| `#/octocat/repositories` | Analyze `octocat`, Repositories view |
| `#/octocat/unknown` | Analyze `octocat`, Network view fallback |
| `#demo/profile` | Demo Profile view, no network |
| `?pat=ghp_secret` | Parameter stripped unread, warning shown |

## Tests

`src/app/route.test.ts` covers parsing, encoding and history behavior. Playwright tests verify that a username in a deep link is not sent to the host when using hash routing and that a legacy `?username=` link loads the result without leaving the login in local storage.

## Related pages

[Getting Started](Getting-Started.md) | [Interactive Demo](Interactive-Demo.md) | [State Management](State-Management.md) | [GitHub API Integration](GitHub-API-Integration.md) | [Security](Security.md)

# Security

WhoDisGit is a read-only static site with no backend. This page describes the controls verified in the repository at version 1.3.0, the data boundary and the known limits. It does not claim that the product is completely secure. The canonical policy is [SECURITY.md](https://github.com/AtaCanYmc/WhoDisGit/blob/main/SECURITY.md), with supporting evidence in [docs/ENGINEERING_AUDIT.md](https://github.com/AtaCanYmc/WhoDisGit/blob/main/docs/ENGINEERING_AUDIT.md).

## Reporting a vulnerability

Report vulnerabilities privately. Do not open a public issue for a potential vulnerability.

1. Use [GitHub Private Vulnerability Reporting](https://github.com/AtaCanYmc/WhoDisGit/security/advisories/new) or email `atacanymc@gmail.com`.
2. Include reproduction steps, affected browser or runtime and potential impact.
3. The policy states that maintainers acknowledge receipt within 48 hours and provide remediation timelines before public disclosure.

Security updates apply to the latest release line only. At version 1.3.0, only 1.3.0 is supported; versions below 1.0 are marked deprecated.

## Data boundary

| Destination | Data sent | When |
| :--- | :--- | :--- |
| `https://api.github.com` | Analyzed username and, if entered, the token | During an analysis |
| `*.githubusercontent.com` | Avatar image requests | When real results render |
| `ghchart.rshah.org` | Analyzed username and visitor IP address | Only after choosing to load the contribution chart |
| Site host (GitHub Pages) | Page request including query string | On page load |

There is no project server, analytics, telemetry, error reporting or tracking pixel.

Hash routes such as `#/octocat/network` stay after `#` and are not sent to the host. Legacy `?username=octocat` links are sent as normal query strings. The demo makes no network request, writes no storage and draws avatars locally. See [Privacy and Local Data](Privacy-and-Local-Data.md).

## Controls in the code

### Tokens and credentials

- Tokens are held in React state for the open page only. Current code never writes a token to `localStorage`, session storage, the address bar, errors, exports or snapshots.
- On startup, `main.tsx` removes any legacy `whodisgit_pat` key left by releases up to 1.1 and shows a notice. It was a plain-text stored token.
- `scrubCredentialUrl` removes `pat`, `token` and `access_token` query parameters without reading their values and returns whether any were found, so the UI can warn that the token should be revoked. The host or browser history may already have seen the original URL.
- The token field asks for no scopes. The create link is `https://github.com/settings/tokens/new?description=WhoDisGit`.
- Only `https://api.github.com` receives the `Authorization: Bearer` header. One client is created per token, so cache and quota state do not cross identities.
- Errors carry only a kind, status and reset time, never headers, URLs or token values.
- Exports serialize selected fields and pass string cells through `redactCredentials`, which masks GitHub token shapes and `bearer` or `token` values.

### Network origin

- `resolveApiUrl` rejects any API URL whose origin is not `https://api.github.com` or that contains embedded credentials. This includes URLs taken from GitHub `Link` headers.
- Requests use `credentials: 'omit'`, `referrerPolicy: 'no-referrer'` and an explicit `X-GitHub-Api-Version`.
- All requests are `GET`. The app has no write path to GitHub.

### Content Security Policy

`vite.config.ts` injects a `Content-Security-Policy` meta tag into production builds only:

```text
default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self';
img-src 'self' data: https://*.githubusercontent.com https://ghchart.rshah.org;
connect-src https://api.github.com; manifest-src 'self'; base-uri 'none'; form-action 'self'
```

- Scripts, styles, fonts, manifest and connections are restricted to the site itself except the GitHub API. Images allow the site, data URLs, GitHub avatar hosts and the contribution chart host.
- The policy is not present in the dev server because hot reload needs inline scripts and a WebSocket. Test the policy with `npm run build` and `npm run preview` or the Playwright suite.
- GitHub Pages cannot send custom response headers, so the policy is a meta tag. `frame-ancestors` is ignored in meta tags, so the site cannot prevent being framed.
- `img-src` allows `ghchart.rshah.org` at the policy level, but the app only creates a chart image after explicit user consent.

### Untrusted content and export safety

- React escapes rendered text; the app never injects HTML from API data.
- `toSafeExternalUrl` accepts only absolute `http` or `https` URLs without a username or password. Invalid, `javascript:`, `data:` or credentialed values are not rendered as links. External links use `noopener noreferrer`.
- CSV cells starting with `=`, `+`, `-`, `@` (after optional whitespace) or with tab, carriage return or newline are prefixed with a single quote to neutralize spreadsheet formulas (CWE-1236). Quotes inside cells are doubled.
- Markdown cells escape HTML and Markdown metacharacters and emit links only after URL validation.
- Snapshot import enforces a 20 MB limit, validates format, version, login, user ID, timestamp and identity entries, copies only known fields, rejects the whole file on any invalid entry and derives avatar and profile URLs from IDs and logins instead of trusting imported URLs.
- JSON parsers copy only fields the app uses, so unknown or private API fields do not enter application state.

### Storage integrity

- `src/storage/browserStorage.ts` wraps reads, writes and removals so blocked, full or corrupted storage never breaks the app.
- Snapshot save and import check the write result and report failure instead of treating it as success.
- Legacy snapshots are read only and never modified or deleted, which keeps rollback to 1.1 possible.

### Supply chain and CI checks

- `.github/dependabot.yml` configures weekly updates for npm dependencies and GitHub Actions.
- CI runs `npm audit --audit-level=high`.
- Unit tests cover URL safety, credential stripping, token redaction, CSV formula neutralization, Markdown escaping and snapshot validation.
- Playwright tests run against the production build and fail on page errors, CSP violations or requests to unexpected hosts. They also check that a token in a URL is removed and never sent to the host or stored.
- CodeQL default setup is enabled in repository settings and reports on pull requests. No CodeQL workflow file is stored in `.github/workflows`; the configuration lives in repository settings.
- Workflow actions are pinned to full commit SHAs with readable version comments, and workflow permissions are restricted to the minimum each workflow needs.

## Threat model and residual risk

| Threat | Control | Remaining risk |
| :--- | :--- | :--- |
| Token leaked via link, history or server log | Parameters stripped unread, warning shown | Host or history may already have recorded the URL; token must be revoked |
| Token read from storage | Tokens kept in memory only | None from storage; a stored legacy token is deleted at startup |
| Token read while page is open | None possible from within the page model | Malicious browser extensions or a compromised device can read page memory |
| Token sent to another host | API origin guard and CSP `connect-src` | Browser extensions or host compromise are outside the app boundary |
| Script injection | React escaping and CSP `script-src 'self'` | CSP is a meta tag and cannot use `frame-ancestors` |
| Malicious profile links | URL scheme and credential validation | Destination site behavior is outside control |
| Spreadsheet formulas in CSV | Formula prefix neutralization | Other spreadsheet features or applications are outside test scope |
| Hostile snapshot file | Size limit, strict validation, selected fields | Browser storage quotas and extension access remain |
| Vulnerable dependencies | Dependabot and `npm audit` in CI | Zero-day vulnerabilities can exist before advisories |
| Clickjacking | Not preventable on GitHub Pages | Site can be framed because headers cannot set `frame-ancestors` |

## What this page does not claim

- No third-party security audit, penetration test or certification is documented.
- Automated tests and lack of a backend reduce exposure but do not prove absence of vulnerabilities.
- The contribution chart is a third-party request after consent. Its availability and privacy practices are outside the project.
- Deleting local data does not revoke a token on GitHub; revoke tokens directly in GitHub settings.

For user-facing steps to manage local data, see [Privacy and Local Data](Privacy-and-Local-Data.md) and [Personal Access Tokens](Personal-Access-Tokens.md).

## Related pages

[Privacy and Local Data](Privacy-and-Local-Data.md) | [Personal Access Tokens](Personal-Access-Tokens.md) | [Architecture](Architecture.md) | [Data Exports](Data-Exports.md) | [Storage and Snapshots](Storage-and-Snapshots.md) | [Deployment](Deployment.md)

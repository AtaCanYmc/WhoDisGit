# Security Policy

## Supported Versions

Security updates are applied only to the latest release line. The table below covers that line; older release lines are not patched.

| Version | Supported | Notes |
| :--- | :---: | :--- |
| 1.4.0 | Yes | Active release branch | <!-- x-release-please-version -->
| < 1.0 | No | Deprecated |

---

## Data Boundary

WhoDisGit is a static site without a backend or telemetry.

| Destination | Data sent | When |
| :--- | :--- | :--- |
| `api.github.com` | Analyzed username and, if entered, your token | During an analysis |
| `*.githubusercontent.com` | Avatar requests | When results are shown |
| `ghchart.rshah.org` (third party) | Analyzed username and your IP address | Only after you choose to load the contribution chart |
| The site's host (GitHub Pages) | Page requests, including the address with its query string | When the page loads |

## Threat Model

| Threat | Control |
| :--- | :--- |
| Token leaked through a link, history or server log | Token parameters are removed unread, and a notice advises revoking the token. The host may already have logged it. |
| Token read from storage | Tokens exist only in memory. Encrypting them in `localStorage` would not help, because any script on the page could read the key too. |
| Token sent to another host | The API client refuses every origin except `https://api.github.com`. |
| Token in errors or exports | Errors carry no request data. Exports contain selected fields only and mask text shaped like a GitHub token. |
| Script injection | React escapes output, and the Content Security Policy allows only the site's own scripts. |
| Malicious profile links | Only `http` and `https` links without embedded credentials are rendered. |
| Spreadsheet formulas in CSV files | Cells that could start a formula are neutralized. |
| Hostile snapshot files | Size limit, strict validation and copying of known fields only. |
| Vulnerable dependencies | Dependabot, CodeQL and `npm audit` in CI. |

### Known limits

- GitHub Pages cannot send custom headers, so the policy is a `<meta>` tag. Browsers ignore `frame-ancestors` there, which means the site cannot prevent being framed.
- Malicious browser extensions, or a compromised device, can read a token while the page is open.
- Use a token without scopes. WhoDisGit reads public data only and never writes to GitHub.

### Deleting local data

Open **Settings** and choose **Delete all local data**. This removes preferences, recent searches and snapshots from the browser.

---

## Reporting a Vulnerability

Security vulnerabilities must be reported privately. Do not open public GitHub issues for potential vulnerabilities.

1. Submit a report through [GitHub Private Vulnerability Reporting](https://github.com/AtaCanYmc/WhoDisGit/security/advisories/new) or send an encrypted email to `atacanymc@gmail.com`.
2. Include reproduction steps, affected browser/runtime environment, and potential impact analysis.
3. The project maintainers will acknowledge receipt within 48 hours and provide remediation timelines prior to public disclosure.


# Troubleshooting

This page matches error messages and states in version 1.3.0 to likely causes. UI text is translated into all five languages, so the wording below is the English equivalent.

## Rate limit reached

**What you see:** a banner or error explaining that the API limit is used up, with a live countdown to reset. If some lists were skipped to save quota, the message distinguishes that case from a quota that was actually exhausted.

**What to do:**

- Wait for the reset time shown in the banner and retry, or
- Enter a Personal Access Token with no scopes to raise the limit from 60 to 5,000 requests per hour. The token field is in **Token and options** on the start page and in the rate-limit banner.

A 304 response from GitHub counts against the anonymous quota; authenticated revalidation does not. See [Rate Limits](Rate-Limits.md).

## Invalid token

**What you see:** "Invalid Token" or an unauthorized error. The run stops because GitHub rejected the token.

**What to do:** check that the token is copied completely and has not expired, or clear it and run without one. The app does not retry a 401. See [Personal Access Tokens](Personal-Access-Tokens.md).

## Access denied

**What you see:** a forbidden error for a 403 response that does not look like a rate limit.

**What to do:** if you use a token, check organization or SSO restrictions on that token. Otherwise retry later. A 403 with remaining quota zero is treated as a rate limit instead.

## User not found

**What you see:** the username was not found. The message includes the entered name.

**What to do:** check the spelling and try again. GitHub returns 404 for missing users, and the client does not retry it.

## Network error

**What you see:** WhoDisGit could not reach the GitHub API.

**What to do:** check your connection, a content blocker that blocks `api.github.com`, or browser privacy extensions. The client retries network failures and 5xx responses up to three attempts with backoff before reporting an error. Requests have a 30-second timeout, and a secondary rate limit may wait up to 60 seconds automatically.

## Incomplete data notice

**What you see:** a notice that data is incomplete, with one or more datasets listed. Possible reasons are an exhausted budget, a failed request after retries, or a count mismatch.

**What to do:** retry the analysis later or with a token. If a follower or following list could not finish, WhoDisGit does not compute relations that need that full list, does not save a baseline and does not compare snapshots. Repositories may be partial, in which case totals are shown as lower bounds. See [Known Limitations](Known-Limitations.md).

## Changes view says no comparison yet

**What you see:** a message that the first complete analysis becomes the baseline, or that storage failed, or that comparison was skipped because data was partial.

**What to do:**

- Run a complete analysis first; the first complete result stores the baseline for that numeric GitHub user ID.
- If storage is unavailable or full, free browser space or enable site storage. The app reports the failed write instead of pretending it saved.
- If one list was partial, rerun when the API is healthy.

A baseline from release 1.1 is shown with a warning because it did not record completeness. Updating the baseline writes a version 2 snapshot. See [Snapshot and Changes](Snapshot-and-Changes.md).

## Demo does nothing in storage

**Expected.** The demo never writes snapshots, preferences, recent searches or usernames, and it sends no requests. Use a real analysis to create local state. See [Interactive Demo](Interactive-Demo.md).

## Contribution chart does not load

The chart is a third-party image from `ghchart.rshah.org` and loads only after you approve it. If you decline or block it, the rest of the Profile view works. A profile without a safe GitHub link shows no chart. The chart does not appear until you choose to load it because that request tells the third party the username and your IP address.

## A short link with a token was ignored

If a link contains `pat`, `token` or `access_token`, WhoDisGit removes the parameter without using it and shows a notice. The token may already have been logged by the host or browser history before the page loaded, so revoke it on GitHub. Never put tokens in links.

## An older token notice appears at startup

Release 1.1 could store a token under `whodisgit_pat`. Current versions remove that key at startup and show a notice. Tokens now live only in memory. No action is needed beyond confirming the old token is revoked if it was not already.

## The result view fails to load

The result workspace is a separate JavaScript chunk. If it cannot load, an error boundary explains the failure and offers a reload. The profile heading stays visible. Retry or check that your network or blocker allows the site's own assets.

## Exports look wrong in a spreadsheet

CSV cells that begin with `=`, `+`, `-`, `@`, tab, carriage return or newline are prefixed with a single quote to prevent formula injection. That is intentional. JSON and NDJSON exports contain raw string values. Markdown tables omit some repository metadata columns to stay readable. See [Data Exports](Data-Exports.md).

## A numbered display or text overflows

Layouts are tested from 320 to 2560 pixels in five languages, including no sideways page scroll at 320 pixels. If you find an overflow, report it with the language, viewport size, browser and username or demo view. See [Contributing](Contributing.md).

## Still stuck

Open an issue in the [repository](https://github.com/AtaCanYmc/WhoDisGit/issues) with steps to reproduce, browser and version. Never include a token or private data in an issue. Security problems go through private reporting, not public issues.

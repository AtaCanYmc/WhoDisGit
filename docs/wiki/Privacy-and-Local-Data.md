# Privacy and Local Data

WhoDisGit is a static site with no backend. Your browser talks to GitHub, keeps a small set of preferences and snapshots locally, and sends nothing to the project. This page explains what is stored, what leaves the browser and how to remove local data.

For the technical controls and threat model, see [Security](Security.md). For exact keys and validation, see [Storage and Snapshots](Storage-and-Snapshots.md).

## What is stored in this browser

All keys are in `localStorage` and start with `whodisgit_`:

| Key | Content | Written when |
| :--- | :--- | :--- |
| `whodisgit_theme` | `dark` or `light` | Only after an explicit theme choice; absent while following the system |
| `whodisgit_lang` | One of `tr`, `en`, `es`, `de`, `fr` | After an explicit language choice |
| `whodisgit_username` | Last analyzed login | Only when **Remember username** is checked |
| `whodisgit_recent` | Up to five recent logins | After a successful analysis or removal of an item |
| `whodisgit_snapshot_v2_{userId}` | One baseline per numeric GitHub ID | First complete analysis or explicit baseline save |
| `whodisgit_snapshot_{login}` | Legacy release 1.1 baseline, read only | Present only if an older release stored it |

Legacy `whodisgit_pat` is deleted at startup and triggers a notice.

Snapshots contain numeric IDs and logins, capture time, completeness and owner metadata. They do not store avatars, profile text, repository lists or derived metrics.

## What leaves the browser

| Destination | Data | When |
| :--- | :--- | :--- |
| `https://api.github.com` | Username, and the token if you entered one | During an analysis |
| `*.githubusercontent.com` | Avatar requests for accounts in real results | When results render |
| `ghchart.rshah.org` | Username and your IP address | Only after you choose to load the contribution chart |
| Site host (GitHub Pages) | Page requests and query string | On page load |

Details:

- The app has no analytics, no tracking pixels, no error reporting service and no project server.
- Hash routes such as `#/octocat/network` stay after `#`, and browsers do not send that part to the host. A legacy `?username=octocat` link is sent as a query string.
- Avatars for real results come from GitHub's image hosts. The demo draws all avatars locally and has no external requests.
- The contribution chart is the only third-party request. It is not loaded until you activate the load control, and the notice explains the privacy cost first.
- The site host and GitHub infrastructure are outside the project's control. Their own logging and privacy terms apply.

## Tokens

A Personal Access Token stays in React state in memory for the open page. It is sent only to `https://api.github.com` and is never stored in `localStorage`, the URL, logs, errors, exports or snapshots. A new tab or reload forgets it. Use a token without scopes. The app never writes to GitHub.

If a link contains `pat`, `token` or `access_token`, the app removes it before rendering, does not use it and shows a warning to revoke it on GitHub because the host or browser history may already have recorded the original URL.

## Demo isolation

The demo profile is fictional. It makes no API request, writes nothing to storage, loads no avatars from GitHub, and gives its accounts no GitHub profile links. The notice at the top of the demo states this.

## Exporting and deleting

Open **Settings** and scroll to **Local Data**:

- **Export snapshots** downloads all version 2 snapshots as `whodisgit-snapshots.json`. Legacy 1.1 entries are not included.
- **Import snapshots** reads a JSON backup up to 20 MB. Every entry must be valid or nothing is imported. A valid entry replaces the baseline for the same numeric user ID.
- **Delete all local data** asks for confirmation and then removes every key whose name starts with `whodisgit_`. It cannot be undone.

Deleting local data does not delete anything on GitHub and does not revoke a token. Revoke tokens on GitHub directly. To erase an in-memory token, close the tab or reload; to erase a cached analysis, start a new analysis or reload.

## Browser storage limits

Storage can be disabled, full or cleared by the browser. Writes are wrapped so failures do not crash the app; when a snapshot save or import write fails, the UI reports the storage failure. Private browsing modes may clear data when the session ends.

## Third parties and links

External links in results open GitHub profiles or repository pages after you click them. They use `rel="noopener noreferrer"` and only safe `http` or `https` URLs. WhoDisGit is independent and not affiliated with GitHub. Spell checking, browser sync and extensions are governed by your browser and its settings.

## Related pages

[Security](Security.md) | [Storage and Snapshots](Storage-and-Snapshots.md) | [Snapshot and Changes](Snapshot-and-Changes.md) | [Personal Access Tokens](Personal-Access-Tokens.md) | [Themes and Languages](Themes-and-Languages.md)

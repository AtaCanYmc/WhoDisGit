# Data Exports

Every account list and the repository table can be exported in four formats. Exports are created entirely in the browser from the rows currently shown, filtered and sorted. No data goes to a server to produce a file.

Implementation: `src/shared/export/columns.ts`, `src/shared/export/formats.ts`, `src/shared/export/download.ts`.

## Identity card

"Create card" in the profile heading makes a picture of the profile, after release 1.4.0. It has three formats (1,200 by 630, 1,080 by 1,080 and 1,080 by 1,350 px), both themes, and can be saved as PNG at double size or as SVG.

- You choose what it shows: name, username, follow relations, repositories, stars, year of joining and profile picture. The picture is off at first. Name or username always stays.
- It shows counts only, never names of other accounts and never a token.
- Relations that an incomplete list cannot prove are "Unknown", and a notice says which list is incomplete.
- Nothing is uploaded. The profile picture is read from GitHub again only when you switch it on.
- The dialog also has the card as text to copy.

File name: `whodisgit-card-{login}-{format}.png` or `.svg`. Details: [Identity card](https://github.com/AtaCanYmc/WhoDisGit/blob/main/docs/design/IDENTITY_CARD.md).

## Formats

| Format | MIME type | Shape |
| :--- | :--- | :--- |
| CSV | `text/csv;charset=utf-8` | Header row plus quoted cells |
| JSON | `application/json` | Pretty-printed array with 2-space indentation |
| Markdown | `text/markdown;charset=utf-8` | Pipe table with escaped cell text and safe links |
| NDJSON | `application/x-ndjson;charset=utf-8` | One JSON object per line with trailing newline |

File naming:

- Account lists: `whodisgit-{group-id}-{login}.{format}`. Group ids are `not-following-back`, `fans`, `mutuals`, `followers` and `following`.
- Repository table: `whodisgit-repos-{login}.{format}`.
- Snapshot backup from Settings: `whodisgit-snapshots.json`.

The export buttons are disabled when the visible row list is empty. Exports follow the current search, group, filter and sort order, so exporting after filtering gives only matching rows.

## Columns

### Accounts

| Header | Key | Markdown table |
| :--- | :--- | :--- |
| Username | `username` | Included |
| Profile URL | `profile_url` | Included as a safe link |
| Avatar URL | `avatar_url` | Included as a safe link |

### Repositories

| Header | Key | Markdown table |
| :--- | :--- | :--- |
| Name | `name` | Included |
| Full Name | `full_name` | Omitted |
| Description | `description` | Included |
| Language | `language` | Included |
| Stars | `stars` | Included |
| Forks | `forks` | Included |
| Is Fork | `is_fork` | Omitted |
| Is Archived | `is_archived` | Omitted |
| URL | `html_url` | Included as a safe link |
| Created At | `created_at` | Omitted |
| Updated At | `updated_at` | Omitted |

Missing values become null in JSON and NDJSON, an empty quoted string in CSV, and a hyphen in Markdown. Booleans pass through as true or false in JSON and NDJSON.

## Security controls

Exports are generated from selected fields only. They never include the API token, the request headers, internal errors or raw API responses.

- **Credential masking:** every string cell passes through `redactCredentials`, which replaces text shaped like a GitHub classic token (`ghp_`, `gho_`, `ghu_`, `ghs_`, `ghr_`, `github_pat_` patterns with at least 10 following word characters) or a `bearer` or `token` value with `[REDACTED]`.
- **CSV formula neutralization:** string cells matching a leading optional whitespace then `=`, `+`, `-` or `@`, or starting with tab, carriage return or newline, are prefixed with a single quote. Quotes inside cells are doubled. This targets spreadsheet formula injection (CWE-1236).
- **Markdown escaping:** cells escape HTML characters and Markdown metacharacters, collapse whitespace and turn links into angle-bracketed autolinks only after `toSafeExternalUrl` accepts them.
- **Link validation:** only absolute `http` or `https` URLs without embedded credentials are exported as Markdown links. Unsafe values become a hyphen.

## Download behavior

`downloadText` creates a Blob, obtains a temporary object URL, clicks a generated download anchor and revokes the URL after one second so the download is not cancelled in browsers that need a tick. No network request is made.

## Snapshot backup

Snapshots are exported and imported separately in Settings, not through list exports. The snapshot file format is documented in [Snapshot and Changes](Snapshot-and-Changes.md) and [Storage and Snapshots](Storage-and-Snapshots.md). It contains only numeric IDs, logins, timestamps, completeness and owner metadata. Import validation rejects unknown shapes rather than trusting extra fields.

## What is not exported

- The current theme or language choice.
- Recent searches or the remembered username.
- The in-memory token.
- Profile facts or the contribution chart image.
- A combined workbook. Each export is one list in one format.

## Related pages

[Network Explorer](Network-Explorer.md) | [Repository Explorer](Repository-Explorer.md) | [Storage and Snapshots](Storage-and-Snapshots.md) | [Security](Security.md)

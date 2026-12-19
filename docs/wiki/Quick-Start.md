# Quick Start

A short checklist for a first run. Full instructions are in [Getting Started](Getting-Started.md).

## In the browser

- Open the app: [atacanymc.com.tr/WhoDisGit](https://atacanymc.com.tr/WhoDisGit/)
- Or open the demo: [atacanymc.com.tr/WhoDisGit/#demo/network](https://atacanymc.com.tr/WhoDisGit/#demo/network)
- Enter a GitHub username and choose **Start Analysis**. Set a token under **Token and options** only if you need a higher quota.
- Read Network, Changes, Repositories and Profile from the workspace navigation.
- Switch theme or language and manage local data in Settings.

## From source

```bash
git clone https://github.com/AtaCanYmc/WhoDisGit.git
cd WhoDisGit
npm install
npm run dev
```

Production check:

```bash
npm run ci
npm run build
npm run preview
```

## Key facts

| Topic | Answer |
| :--- | :--- |
| Current version | 1.4.0 |
| Token storage | In memory only, sent only to `https://api.github.com` |
| Stored locally | Theme and language choice, remembered username, up to five recent logins, one snapshot per GitHub user ID |
| List exports | CSV, JSON, Markdown, NDJSON |
| Languages | Turkish (default), English, Spanish, German, French |
| Themes | System, Dark (Observatory), Light (Atlas) |
| Data source | GitHub REST API, public data, read-only |

Next: [Interactive Demo](Interactive-Demo.md) | [Personal Access Tokens](Personal-Access-Tokens.md) | [Privacy and Local Data](Privacy-and-Local-Data.md).

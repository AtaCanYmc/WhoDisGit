# Interactive Demo

The demo shows the complete workspace without contacting GitHub. It is available at [https://atacanymc.com.tr/WhoDisGit/#demo/network](https://atacanymc.com.tr/WhoDisGit/#demo/network) and from the demo action on the start page.

![Demo workspace in the dark Observatory theme showing the conjunction figure and account groups](assets/demo-network-dark.webp)

## What the demo proves

- The workspace, views, filters, exports, figure selection and zoom work with a deterministic fictional dataset.
- The app can open a result directly without sending an API request.
- No personal data is required to evaluate the interface.

## The fictional profile

The demo is defined in `src/features/demo/demoProfile.ts` and shown as `Demo Cartographer`. Its fixed figures are 136 followers, 74 followed accounts and 112 mutual follows. That leaves 24 fans (followers only), 112 mutuals and 49 accounts followed only, for 322 total accounts with a known relation.

All accounts, names and avatars are fictional. Avatars are drawn locally rather than loaded from GitHub. Accounts in the demo have no links to real GitHub profiles, so a made-up name cannot point to a stranger.

The demo also contains fictional repositories and a fictional baseline comparison for the Changes view. See [Demo data and tests](https://github.com/AtaCanYmc/WhoDisGit/blob/main/src/features/demo/demoProfile.test.ts).

## Demo isolation

| Behavior | Demo |
| :--- | :--- |
| GitHub API requests | None |
| External requests | None |
| Browser storage writes | None |
| Snapshot creation or changes | None |
| Account links | None |
| Avatar source | Drawn locally |

When the demo opens, an info notice states that the profile and all accounts are fictional and that no request was sent to GitHub. The button in that notice exits the demo and returns to the real start flow.

The demo route is `#demo/network`, with the other views available as `#demo/changes`, `#demo/repositories` and `#demo/profile`. Changing the hash to a normal profile route starts a real analysis.

## Try these actions

1. Select a group in the account list and watch the other groups fade in the figure.
2. Select a mark, or use the locate button in a row, to draw crosshairs and open the preview bar below the figure.
3. Zoom the figure when marks are crowded, drag to pan, or click a point to center it.
4. Search and sort a list, then export it as CSV, JSON, Markdown or NDJSON.
5. Open Repositories and change filters or sort order.
6. Open Changes to see the fictional snapshot difference.

![Demo workspace on a phone-sized viewport with the figure first and the account list below](assets/demo-mobile-dark.webp)

## What is not tested by the demo

The demo uses embedded and drawn assets. It does not measure real GitHub API latency, real rate limits or real remote avatars. Real-phone and screen-reader testing are still open items listed in [Accessibility](Accessibility.md) and [Known Limitations](Known-Limitations.md).

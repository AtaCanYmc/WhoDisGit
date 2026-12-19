# Known Limitations

This page separates verified limits of version 1.3.0 from planned work. For future milestones see [Roadmap](Roadmap.md) and [Design Roadmap](Design-Roadmap.md). For troubleshooting steps see [Troubleshooting](Troubleshooting.md).

## Data and GitHub API limits

- **Read-only:** WhoDisGit never follows, unfollows or modifies anything on GitHub. It requests no write scopes.
- **No unfollow history from GitHub:** GitHub does not expose who unfollowed when. Without a local baseline there is no evidence an account ever followed you. The interface says "You follow only" instead of "Unfollowers" for current non-reciprocal accounts.
- **Anonymous quota:** 60 requests per hour per IP address. One profile with 250 followers needs at least 3 follower pages plus other requests. A scoped token raises the limit to 5,000 requests per hour.
- **Partial lists stay partial:** if quota or errors stop a list, relationships that need that list are shown as unknown and no snapshot is created or compared. This is intentional.
- **Five percent count tolerance:** a complete list whose shortfall from the profile counter is up to 5 percent is still accepted with a count mismatch warning. GitHub counters can drift, for example from suspended accounts. This tolerance is a heuristic, not a guarantee.
- **No GraphQL adapter:** only the REST API is used. The GraphQL adapter is deferred in the roadmap.
- **No live monitoring:** the app sees changes only when you run an analysis. There is no server or background job.
- **Third-party availability:** GitHub API outages, rate-limit changes or endpoint changes can break analysis until code is updated.

## Product scope

- **One baseline per numeric GitHub user ID.** Changes compares the current followers with that baseline, or reports the first baseline. Many snapshots per user, retention and growth charts are planned for milestone E.
- **Legacy 1.1 snapshots:** read only, never modified or deleted. Their completeness is treated as `unknown`, so they are marked as an unverified baseline when compared. They are not included in snapshot exports.
- **No two-profile comparison:** side-by-side comparison is planned milestone H.
- **Repositories:** public repositories owned by the profile only, requested with `type=owner`. Private repositories and organization repositories are not included. The repository table shows the first 100 rows and then all on request.
- **Repository totals on partial data:** stars and forks are lower bounds marked with `≥`, and primary language is shown as unknown when repositories are partial.
- **Contribution chart:** optional third-party image from `ghchart.rshah.org`, loaded only after consent. It is not part of the GitHub API data and does not work offline.
- **No command palette, Storybook or multi-chart dashboards.** Those were explicitly rejected or deferred in design decisions and roadmap milestones.
- **No HTML report or versioned export format yet**; that remains milestone K.

## Storage limits

- **Browser-local only:** preferences and snapshots live in `localStorage`. They do not sync across browsers or devices. Clearing site data or using private browsing can remove them.
- **Storage can be blocked or full:** writes are wrapped and reported, but snapshots and preferences cannot be saved if the browser refuses storage or quota is exhausted.
- **Delete all local data:** removes keys starting with `whodisgit_` in this browser origin only. It does not affect GitHub and does not revoke tokens.
- **Snapshots are not encrypted:** they contain numeric IDs, logins, capture time and completeness. Treat exported backup files as potentially sensitive.
- **Token not saved:** every reload or new tab requires entering the token again if you need the higher quota. A legacy token from older releases is deleted at startup.

## Browser and device limits

- **Tested browsers:** automated browser tests run on desktop Chromium and Pixel 7 mobile emulation. Safari and Firefox were not tested; the visual QA doc notes the installed browser builds did not match the Playwright version during that check.
- **Real phones not measured:** performance and touch behavior were measured in headless Chromium, including slowed CPU emulation, not on a real phone. U4 real-device measurement is still open.
- **Screen readers not tested:** VoiceOver, NVDA and TalkBack have not been tested. Accessibility audits are automated, not a conformance certification.
- **Forced colors:** tested in Chromium emulation only, not in a real Windows high-contrast theme.
- **Zoom:** 200 percent text zoom and testing with people with disabilities remain open.
- **Offline:** there is no service worker. The app has a PWA manifest and icons but is not a full offline application; analyses still need GitHub API access.
- **CSP only in production:** the dev server omits the policy. CSP behavior must be tested against a production build.
- **Framing protection:** GitHub Pages cannot send custom headers and `frame-ancestors` is ignored in meta tags, so the site cannot prevent being framed.
- **Social previews:** one static page cannot vary by language, so Open Graph title, description and image are in English while the app defaults to Turkish.
- **Language copy:** translations are complete in five languages, but native-speaker review is still open.
- **Turkish and German layout:** longer headlines use per-language size rules; at 320 pixels some German tab labels need two lines.

## Figure and visualization limits

- **Positions carry no meaning:** marks are deterministic but their position inside a region does not encode a rank or relationship. No grid is shown because it would invite reading meaning into positions.
- **Above 10,000 accounts:** one mark represents several accounts and individual marks cannot be selected; the account list still contains every account and remains the accessible alternative.
- **Marks are not a graph:** there are no links between other accounts because GitHub data does not provide them.
- **Open visual points:** a selected account label can cover part of a disc label or curved label; with identical follower and following sets, one disc outline can hide the other, though both labels remain.
- **Charts:** only current repository bars and the conjunction figure exist. The broader chart rules and palettes in the design docs describe future work.
- **Motion:** the shipped comparison animation is the 900 ms conjunction sequence and interface transitions. The wider motion work of U5 is ready for review and not yet released.

## Security and privacy limits

- **In-memory token exposure:** a malicious browser extension or compromised device can read page memory while the token is in use.
- **Legacy link tokens:** a token pasted into a URL before the app loads may already be in host logs, browser history or referrer data. The app strips the parameter unread and warns, but only revoking the token removes the risk.
- **Legacy query usernames:** `?username=` links are sent to the host; hash routes after `#` are not.
- **Third-party requests after consent:** avatars come from GitHub image hosts for real results; the contribution chart comes from `ghchart.rshah.org`. Demo data makes no external requests.
- **No independent security certification:** the engineering audit is internal project documentation, not a third-party penetration test.
- **CodeQL configuration:** CodeQL default setup is enabled in repository settings and reports on pull requests. No CodeQL workflow file is stored in `.github/workflows`, so the configuration lives in repository settings rather than versioned files.

## Brand and claims

- **Trademark search open:** the conjunction symbol has not had a trademark search before launch.
- **No design awards:** WhoDisGit has not received Awwwards or other design recognition. Launch material in U8 is not started and no entry has been submitted.
- **Design prototypes are not features:** files in `docs/design/prototypes/` are isolated exploration files. Only behavior in `src/` and the production build is shipped.
- **Social image updates are manual:** `public/social.png` is the current Open Graph image. The GitHub repository social preview is uploaded in repository settings and is not stored in the repository.
- **Stale art direction status:** `docs/design/ART_DIRECTION.md` still says the direction awaits approval while the roadmap records U0 approved and the code is shipped.

## Related pages

[FAQ](FAQ.md) | [Troubleshooting](Troubleshooting.md) | [Accessibility](Accessibility.md) | [Security](Security.md) | [Roadmap](Roadmap.md) | [Design Roadmap](Design-Roadmap.md)

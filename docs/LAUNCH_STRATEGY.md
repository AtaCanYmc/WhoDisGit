[← Back to Documentation Index](README.md) · [Root Repository](../README.md)

# Launch Strategy

This is an organic growth plan for WhoDisGit. The goal is useful software, qualified feedback and real contributors. It does not use purchased stars, followers, reviews or awards, fabricated testimonials, automated spam, vote rings or fake community activity.

Related documents: [Repository Audit](REPOSITORY_AUDIT.md), [Repository Governance](REPOSITORY_GOVERNANCE.md), [Repository Maintenance](REPOSITORY_MAINTENANCE.md), [Release Guidelines](RELEASE_GUIDELINES.md) and [Known Limitations](wiki/Known-Limitations.md).

## Positioning

Present WhoDisGit as a privacy-first, client-side GitHub relationship and repository explorer with an explicit completeness model. Do not present it as an "unfollower tracker".

Core message:

> See who follows you back on GitHub, who does not, and what your repositories add up to. Everything runs in your browser. No account, no backend, no telemetry.

Only use claims supported by the current release. At version `1.3.0`, the verified product facts include:

- Network, Changes, Repositories and Profile views use public GitHub data.
- Incomplete lists are marked and values that cannot be proven are shown as unknown, never as zero.
- Accounts are matched by numeric GitHub ID, so login changes do not create false lost or new followers.
- Optional tokens stay in memory and are never stored or placed in links.
- Five languages and two themes are available.
- Exports support CSV, JSON, Markdown and NDJSON.
- The demo profile is fictional and sends no requests to GitHub.
- Repository code is MIT licensed.

### Claims to qualify

| Topic | Accurate wording |
| :--- | :--- |
| Unfollow history | The interface shows "You follow only" for current non-reciprocal follows. A lost follower is shown only after an earlier complete baseline exists. GitHub does not provide unfollow history. |
| Privacy | Say no backend and no telemetry, read-only GitHub requests, memory-only tokens and consent for the third-party contribution chart. Do not claim complete anonymity or offline operation. |
| Accessibility | Say keyboard operation and automated axe checks exist. Do not claim WCAG conformance. Tests run in the engines of Chrome, Safari and Firefox. Screen readers and real phones still need testing as recorded in [Design Roadmap](../DESIGN_ROADMAP.md) and [Accessibility](design/ACCESSIBILITY.md). |
| Performance | Quote a number only when it comes from a reproducible measurement of the current release. Do not present a Lighthouse score as proof of accessibility or general quality. |
| Browser support | State what has actually been tested. Do not say all browsers or all devices. |
| Hosting and offline behavior | The project is a static site on GitHub Pages. Do not imply a hosted analytics service, account system or service worker exists. |
| Design status | Spectral Atlas milestones U0 through U7 are approved, with checks on real phones and with a screen reader open, and U8 is ready for review. Do not call the redesign fully finished. |

## Readiness gates

Do not start broad promotion until each gate is resolved or explicitly accepted with a written reason.

| Gate | Current state on 2026-12-19 | Exit condition |
| :--- | :--- | :--- |
| Product readiness | `1.3.0` is live. Real-phone performance is not confirmed. U5, U6 and U7 are approved but not released, and U8 is ready for review. Checks on real phones and with a screen reader are open. | Owner decides whether to launch on `1.3.0`, after U6 mobile work, or after U7 production hardening. Record the chosen scope and link known limitations. |
| Public metadata and assets | Met on 2026-12-19: A4 resolved in `c0b7caa`; manifest and package descriptions match the current identity, the legacy banner was removed and repository `og:image` matches `public/social.png`. | Recheck manifest, package metadata, README, social preview and images after metadata changes. |
| Community routing | Resolved A5, A6 and A7 in `c0b7caa`: contributor docs, support guide and conduct contact are aligned, community profile is verified at 100 percent and the default PR template path is detected. Approved Discussions category structure and pins are still pending manual web UI work. | Apply categories, move and pin threads; verify the New issue and New pull request pages visually if desired. |
| Repository controls | Actions are SHA-pinned and the Node 22, 24 and 26 CI matrix plus `Browser Tests` passed on `main` at `c0b7caa`. No `RELEASE_PLEASE_TOKEN` is configured; the main ruleset is active with a legacy bypass and one-approval rule; PR #57 conflicts with `main` until the `always-update` sync fix is merged and Release Please refreshes it with a token. | Configure `RELEASE_PLEASE_TOKEN`, merge the sync fix, confirm PR #57 is conflict-free with all four current checks green before merging, replace the ruleset after approval, and decide on the optional Actions SHA-pinning setting. |
| Launch assets | README and wiki screenshots use the fictional demo profile. Recordings and channel-specific copy are not prepared. | Prepare assets from the released production build with fictional data only. Add alt text and captions. Verify licenses and credits. |

### Guardrails

- Do not purchase stars, followers, reviews, award placements or engagement.
- Do not create fake accounts, testimonials, comments, reactions, polls or reviews.
- Do not ask anyone to upvote, star or comment in exchange for anything.
- Do not use vote rings, engagement pods, mass direct messages, scraped emails or automated cross-posting.
- Do not add analytics, tracking pixels or telemetry to the app to measure growth.
- Disclose that you are the maintainer whenever posting in communities.
- Respect each community's self-promotion and showcase rules. Read them before posting.
- Do not claim an award, nomination, audit result, benchmark or user count that is not verified.
- Do not use real accounts, follower lists or profile data in public assets without explicit consent.

## Channel plan

| Priority | Channel or feature | Purpose | Main risk to control |
| ---: | :--- | :--- | :--- |
| 1 | GitHub discovery | Make the repository understandable and trustworthy to visitors | Metadata, docs or screenshots drifting from the live release |
| 2 | Contributor onboarding | Make real contributions possible and reviewable | Filler issues, unclear scope or unreviewed pull requests |
| 3 | Dev.to | Publish technical write-ups that are useful on their own | Repetitive promotion or unverified claims |
| 4 | Developer communities | Get qualified feedback and learn from practitioners | Self-promotion rules, unsolicited links or poor fit |
| 5 | LinkedIn | Share design and engineering decisions in public | Generic promotional tone or engagement pods |
| 6 | Show HN | Reach technical users who value transparent engineering | Hype, timing before readiness or weak limitation notes |
| 7 | Reddit | Reach relevant developer and creator communities | Subreddit rules, duplicate posts and drive-by links |
| 8 | Product Hunt | Reach early adopters after the product and assets are ready | Upvote requests, fake reviews or launching too early |
| 9 | Shareable Spectral Identity Cards | Give users a useful artifact worth sharing | Privacy leakage, gamification or fake engagement |
| 10 | GitHub README widgets | Make project or profile summaries easy to share truthfully | Backend dependency, stale data, rate limits or exposed tokens |
| 11 | Awwwards preparation | Prepare an honest design case study and possible entry | Fees, award expectations and submitting unfinished work |

## 1. GitHub discovery

The repository is the primary landing page for developers. Make it accurate and useful before driving traffic elsewhere.

- Keep the repository description, homepage, 20 topics, README and social preview aligned with the current release.
- Keep the live app, demo profile, release badge, screenshots and documentation links near the top of README.
- Keep `Fictional demo profile` and the privacy model easy to find. Do not blur real analysis and demo data.
- Link the wiki, technical docs, releases, discussions, security policy and contributing guide through a clear documentation index.
- Keep the resolved findings A4, A5, A6 and A7 accurate: public metadata, contributor guidance, support routing and the conduct contact must not drift after merge. The repository social preview and 100 percent community profile were verified on 2026-12-19.
- Use issue templates for reproducible bugs and discussions for questions, feedback and design topics. Keep security reports private.
- Maintain release notes that explain user-facing changes and known limitations. Do not add vanity badges or unverifiable status badges.
- Do not use star exchanges, follow-for-follow requests or coordinated starring.

Useful signals: repository views, clones, referrers, release interest, issue and discussion quality, documentation visits, forks that lead to pull requests and repeat contributor activity. Stars alone are not the goal.

## 2. Contributor onboarding

Contributors need a working path before a public invitation.

- Use the aligned prerequisites in [Contributing Guide](../CONTRIBUTING.md): Node support and CI matrix, consent-gated third-party chart, supported versions and available commands.
- Apply the discussion categories and explain where bugs, ideas, questions, design topics and security reports belong.
- Open `good first issue` items only for real, scoped tasks with files, acceptance criteria and a maintainer available to review. Verified audit findings or small roadmap tasks are better candidates than invented filler issues.
- Label issues by area and difficulty with existing labels where possible. Do not mark architectural or invariant-changing work as beginner-friendly.
- State the review expectations: tests, docs, five-locale strings for user-facing text, no network access in tests, light and dark theme checks, and `npm run ci`.
- Explain the completeness invariant and snapshot rules before anyone changes domain or storage behavior. Link [Architecture](ARCHITECTURE.md) and [Storage](STORAGE.md).
- Credit contributors in release notes or pull requests when work lands.

Do not create busywork issues, promise instant review, merge unreviewed work or encourage mass AI-generated pull requests.

## 3. Dev.to

Publish technical articles that remain useful even if the reader never uses WhoDisGit. Link the repository or demo naturally at the end, not in every paragraph.

Candidate articles:

1. **Why "unfollowers" is often a false claim, and how to model follower changes honestly.** Explain current non-reciprocal follows, proven historical changes, completeness states and baselines.
2. **Drawing area-proportional conjunction diagrams with SVG.** Cover circle geometry, lens area, clipping, selection behavior, incomplete states and the fact that positions carry no meaning.
3. **Using the GitHub REST API from the browser without turning it into a scraper.** Cover pagination, request budgets, rate limits, retries, ETags, deduplication and read-only scopes.
4. **What Lighthouse 100 and zero axe issues do not prove about accessibility.** Separate automated checks from screen-reader, real-device and user testing, and list current gaps.
5. **Building a five-language, two-theme interface with Tailwind v4 and self-hosted type.** Discuss color and text roles, contrast, forced colors, bundle impact and translation test constraints.

Guidelines:

- Use code and measurements from the repository that actually apply to the release.
- Use fictional demo data in images.
- Make each post stand alone. Do not republish the same article across every channel on the same day.
- Do not disclose an unfixed security issue in an article before coordinated disclosure.

## 4. Developer communities

Choose communities where the product solves a real problem or the implementation teaches something useful. Consider GitHub and open-source maintainers, React, TypeScript, Tailwind CSS and Vite groups with showcase channels, data visualization and frontend design groups, privacy-focused and client-side web groups, and Turkish developer communities where the default Turkish interface is relevant.

Before posting:

- Read current self-promotion, showcase and link rules.
- Confirm the community discusses this kind of project.
- Write one tailored post. Lead with a problem, design decision or question, not a list of features.
- Disclose ownership and link the source and demo.
- Do not post in unrelated repositories, drop links in other threads or send cold direct messages to maintainers.
- Do not ask for stars, votes or supportive comments.

Answer criticism with evidence or convert valid feedback into an issue or roadmap item. Leave a community when its rules prohibit the post instead of working around them.

## 5. LinkedIn

Use LinkedIn for build-in-public engineering and design notes, not generic launch announcements.

Post topics:

- Why the product says "You follow only" instead of calling people unfollowers.
- How exact circle-circle intersection geometry became the Network figure.
- What changed with the Spectral Atlas identity, Observatory and Atlas themes, self-hosted fonts and performance tradeoffs.
- Lessons from a client-side app that refuses to show partial data as complete.
- What automated accessibility checks do not prove.

Use one strong visual from the fictional demo, a short explanation and a link to the demo or a technical write-up. Do not use engagement pods, comment-for-comment groups or motivational filler. Separate personal and project accounts only if the owner actually uses them.

## 6. Show HN

Timing: after product readiness, responsive behavior, documentation and known limitations are good enough for public technical review.

Post design:

- Use a factual title such as `Show HN: WhoDisGit - See who follows you back on GitHub, in your browser`.
- Link to the live app or a clear landing page with an obvious demo path.
- In the first comment, explain the engineering decisions: direct browser calls to GitHub, completeness states, numeric ID matching, pagination and budgets, rate limits, local snapshots and why the app avoids the word "unfollowers".
- State known limitations before others find them: token memory-only behavior, third-party chart consent, untested browsers or screen readers, and any accessibility gaps still open.
- Answer technical questions directly. Accept valid criticism and turn it into issues, docs or fixes.

Do not create fake accounts, ask friends to comment positively, describe preliminary results as validated research or use award language before an award exists.

## 7. Reddit

Check current rules and audience fit for each candidate community before posting. Relevant categories include GitHub and open-source groups, web development and frontend groups, side-project and data visualization groups, and local developer groups where applicable.

- Write a community-specific post. A technical breakdown fits a web development group better than a generic launch announcement.
- Start with the problem and what is different: local-only data, explicit completeness, read-only behavior and the conjunction figure.
- Use demo screenshots. Never show real accounts or real follower data.
- Mention that the project is free and open source and link the source and live app.
- Participate in the thread and follow moderator instructions.
- Do not cross-post identical text to many subreddits at once.
- Do not use alt accounts, vote manipulation, "upvote if" requests or comment spam.

## 8. Product Hunt

Timing: only after readiness gates, stable mobile behavior and final launch assets. Product Hunt is optional and is not a substitute for a useful product.

Preparation:

- Complete the maker profile and write a clear, factual product description.
- Use a short title that states the value: follow relationships, repository totals and local changes in the browser.
- Prepare gallery images and a short recording from the current production build with fictional demo data.
- Write a first comment explaining why the project exists, the completeness invariant, why "You follow only" replaced "Unfollowers" and how the privacy model works.
- Put the demo link prominently so visitors can inspect the product before granting GitHub API data.
- Prepare concise answers for privacy, rate limits, token handling, accessibility gaps, browser support and why the app uses the GitHub REST API.

Do not ask for upvotes in exchange for anything, coordinate voting groups, use alternate accounts or invite positive reviews that people have not independently formed. Do not launch before the landing page, demo and docs match the release.

## 9. Shareable Spectral Identity Cards

This is a proposed feature, not shipped behavior. Build it only if it gives users a useful artifact and meets privacy and completeness rules.

Recommended model:

- Generate cards locally in the browser from the demo profile or a user's own analysis.
- Include the conjunction figure, theme variant, selected public metrics, completeness state and generation date.
- Show `Unknown` or `Partial` honestly. Never show zero for an incomplete list.
- Offer download as a static image and copyable text. Do not upload card data to a server, add tracking pixels or require an account.
- Exclude tokens, local snapshot identifiers, private notes and unsigned-in profile data.
- Prefer self-profile cards or demo cards. Do not expose another person's follower data without consent.
- Keep the visual identity consistent: Archivo, Geist Mono, Observatory and Atlas themes, conjunction marks and plain language.
- Do not create automatic posting, referral links, "share to unlock" mechanics, follower-count competitions or status pressure.

Acceptance criteria before release:

- Works with incomplete and large datasets.
- Accurate alt text and an accessible download flow.
- No network request is required to generate or download a card.
- Clear labeling that the card was generated from local data.
- No seeded cards or fake testimonials presented as community activity.

## 10. GitHub README widgets

Distinguish two different ideas.

**Project README presentation:** keep the main repository README current with a demo link, accurate screenshots from the current release, a release version badge, architecture image and documentation links. This is maintenance, not a new feature. Avoid badge clutter and unverifiable badges.

**User profile README widgets:** a future opt-in card or SVG/PNG export that lets a consenting user show a small public summary in their own GitHub profile README.

Constraints:

- A live hosted widget would require a backend or third-party cache and conflicts with the current no-backend, privacy-first architecture. Prefer user-generated static exports or local generation.
- Any widget must state completeness, avoid showing unknown values as zero and never expose a token.
- Do not use a widget as a tracking beacon or dynamic follower-count pressure.
- If a hosted widget is ever considered, document hosting, caching, rate limits, abuse controls, data retention and revocation before building it.
- Do not add a server just for vanity metrics.

## 11. Awwwards preparation

Treat Awwwards as a possible recognition opportunity after the product and presentation are ready, not as a growth guarantee.

Preparation:

- Finish U8 and the open checks or explicitly decide which milestones are complete enough for submission. Do not submit while real-device, browser or accessibility checks remain open without disclosing them.
- Keep the [case study](launch/CASE_STUDY.md) and the [entry drafts](launch/AWARD_ENTRIES.md) current: problem, concept, Spectral Atlas direction, conjunction geometry, typography and color, motion, accessibility evidence, performance evidence and known limitations.
- Capture screenshots and motion from the released production build only.
- Use fictional demo data everywhere. Prepare alt text and captions for every asset.
- Verify font licenses, credits and asset ownership.
- Ensure every claim matches the live app and repository documents.
- Include desktop, mobile, both themes and incomplete-data states.
- Do not claim an award, nomination or shortlist before it is granted.
- Do not pay entry fees or submit without explicit owner approval.

## Rollout sequence

### Phase 0: Product and trust readiness

- Merge the resolved metadata, documentation and workflow changes, and complete owner actions for A1, A2, A8 and A9.
- Complete the discussion category setup and pin the welcome thread.
- Compare the prepared [screenshots and recording](launch/MEDIA.md) with the release.
- Record the owner's decision on launch scope: current release, after U6, or after U7.

### Phase 1: Owned channels and useful content

- Finish repository discovery details and contributor onboarding.
- Publish one technical Dev.to article and one build-in-public LinkedIn note when they are ready.
- Join a small number of well-matched developer community conversations.
- Collect feedback through discussions and issues. Do not ask for stars or upvotes.

### Phase 2: Controlled launch tests

- Prepare Show HN and one or two community-specific Reddit posts.
- Launch one primary channel at a time so feedback can be handled.
- Track qualitative friction reports, not only traffic.
- Fix high-friction problems before the next channel.

### Phase 3: Broader launch

- Prepare Product Hunt only after the landing page, demo, support path and known limitations are stable.
- Publish technical follow-ups based on real questions from earlier channels.
- Consider Shareable Spectral Identity Cards and profile README exports only after they meet privacy and completeness acceptance criteria.

### Phase 4: Award preparation and sustained maintenance

- Complete the Awwwards case study package when the design milestones are ready enough.
- Submit only with explicit owner approval.
- Continue release notes, issue triage, discussion replies and documentation maintenance. Sustained usefulness matters more than a launch spike.

## Launch assets and fact sheet

Canonical links:

| Item | Link |
| :--- | :--- |
| Live app | `https://atacanymc.com.tr/WhoDisGit/` |
| Interactive demo | `https://atacanymc.com.tr/WhoDisGit/#demo/network` |
| Repository | `https://github.com/AtaCanYmc/WhoDisGit` |
| Releases | `https://github.com/AtaCanYmc/WhoDisGit/releases` |
| Discussions | `https://github.com/AtaCanYmc/WhoDisGit/discussions` |
| Wiki | `https://github.com/AtaCanYmc/WhoDisGit/wiki` |
| Security policy | `https://github.com/AtaCanYmc/WhoDisGit/security/policy` |
| License | `https://github.com/AtaCanYmc/WhoDisGit/blob/main/LICENSE` |

Images, alternative texts, the recording and a video plan are in [Launch Media](launch/MEDIA.md).

Asset rules:

- Use screenshots and recordings from the released production build with fictional demo data.
- Include both themes where useful and at least one incomplete-data state when showing the completeness model.
- Keep alt text factual and describe the figure and lists.
- Verify licenses for fonts, icons and images before external use.
- Do not add logos or claims implying endorsement by GitHub or another organization.

## Measurement without surveillance

WhoDisGit intentionally has no client analytics. Do not add tracking just to measure a launch.

Use low-surveillance and qualitative signals instead:

- GitHub repository views, clones, referrers, stars, forks, watchers and release activity.
- Issue and discussion quality, unanswered questions and response time.
- Documentation and wiki visits where GitHub provides aggregate data.
- Pull requests, contributor follow-ups and feedback from community threads.
- Repeated user questions that reveal documentation or product gaps.

Do not pretend to measure repeat usage accurately without tracking, and do not introduce analytics to fix that gap.

Review results monthly:

- Which channel produced useful feedback rather than only traffic?
- Which questions keep repeating and should become docs or product fixes?
- Which claims or assets are now stale?
- Which community relationships are worth maintaining?
- Which channel produced noise without user value and should stop?

The primary growth metric is useful outcomes for users and contributors, supported by accurate public claims.

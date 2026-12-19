# Design Roadmap

The canonical design plan is [DESIGN_ROADMAP.md](https://github.com/AtaCanYmc/WhoDisGit/blob/main/DESIGN_ROADMAP.md). It covers the Spectral Atlas identity and links each milestone to evidence under `docs/design/`. This page summarizes status as of version 1.4.0, commit `81dd32b`, verified on 2026-12-19.

A milestone starts only after the previous one is approved. It is complete only with linked evidence. Work time in the canonical plan is a rough estimate for uninterrupted agent work, and excludes reviews, real-device tests and tests with people.

## Milestone status

| Milestone | Status | Summary |
| :--- | :--- | :--- |
| U0. Discovery and art direction | Approved 2026-12-19 | Interface audit, research, three explorations, initial tokens, brand, measurements |
| U1. Brand and design system | Approved 2026-12-19 | Theme tokens, self-hosted fonts, symbol, icons, components, dark and light themes, system theme |
| U2. Landing page | Approved 2026-12-19 | New start page, fictional demo profile, localized page metadata and English social image |
| U3. Workspace | Approved 2026-12-19 | App shell, hash-addressable Network, Changes, Repositories and Profile views, account browser, settings dialog |
| U4. Developer Constellation | Approved 2026-12-19 | Production conjunction figure with linked lists, selection, preview, zoom, pan and comparison sequence |
| U5. Motion and interaction | Approved 2026-12-19 | Motion tokens, page change with View Transitions, zoom movement, reviewed loading, error and cancelled states, no command palette |
| U6. Mobile and browsers | Approved 2026-12-19, device checks open | WebKit and Firefox tests, phone and landscape layouts, touch selection, language checks. Real phones, VoiceOver and TalkBack are still open |
| U7. Production hardening | Approved 2026-12-19, screen reader open | Lighthouse and bundle limits in CI, visual comparison, 200 percent text, shipped license texts, removed prototypes, account list with its own scroll area on desktop |
| U8. Launch preparation | Approved 2026-12-19, not published | Images, recording, case study, video plan and drafts for award entries in `docs/launch/`. Nothing was submitted |
| Final polish | Merged 2026-12-19, device checks open | Labels that keep clear of each other, both outlines for equal lists, larger text on large screens, start page with open options |
| U9. Spectral Identity Card | Built, in review | [Content, privacy, export, criteria and results](https://github.com/AtaCanYmc/WhoDisGit/blob/main/docs/design/IDENTITY_CARD.md) |

## U4 open items

U4 has one unchecked task, which moves to U6: measure on a real mid-range phone and switch to canvas only if needed. Performance was measured with a slowed CPU in headless Chromium, which gave no reason for canvas, but a real phone was not measured. The performance goal in the roadmap is not confirmed on a real phone.

U4 also depends on the decision to take the graph view from engineering milestone J.

## U2 acceptance note

The landing page acceptance target included SEO at least 95. Lighthouse reports 92 because the Content Security Policy blocks Lighthouse's own `robots.txt` request under page rules. Search engines are not affected. The roadmap records U2 as approved with SEO at 92.

## Open decisions and tasks

From the canonical roadmap and design documents:

- Trademark search for the conjunction symbol before launch, owner action, still open.
- Copy review by native speakers in five languages, owner action, still open.
- Measurement on a real mid-range phone.
- Testing on real phones and with screen readers.
- Forced colors tested in Chromium emulation only, not a real Windows contrast theme.
- Testing with people with disabilities is not done.
- The roadmap notes a rejected layout and open visual points in `docs/design/VISUAL_QA.md`, such as selected labels covering parts of disc labels.

## Where evidence lives

- `docs/design/evidence/`: captures for baseline, U1 to U7, range tests, forced colors, comparison stills and recordings.
- The U0 prototypes were removed in U7 and remain in the Git history.
- `docs/design/tools/`: capture, layout audit, font subsetting, social image and launch media scripts, plus the deterministic fixture used for screenshots.
- Design documents: [Art direction](https://github.com/AtaCanYmc/WhoDisGit/blob/main/docs/design/ART_DIRECTION.md), [Brand guidelines](https://github.com/AtaCanYmc/WhoDisGit/blob/main/docs/design/BRAND_GUIDELINES.md), [Design system](https://github.com/AtaCanYmc/WhoDisGit/blob/main/docs/design/DESIGN_SYSTEM.md), [Motion spec](https://github.com/AtaCanYmc/WhoDisGit/blob/main/docs/design/MOTION_SPEC.md), [Data visualization](https://github.com/AtaCanYmc/WhoDisGit/blob/main/docs/design/DATA_VISUALIZATION.md), [Accessibility](https://github.com/AtaCanYmc/WhoDisGit/blob/main/docs/design/ACCESSIBILITY.md), [Performance budget](https://github.com/AtaCanYmc/WhoDisGit/blob/main/docs/design/PERFORMANCE_BUDGET.md), [Visual QA](https://github.com/AtaCanYmc/WhoDisGit/blob/main/docs/design/VISUAL_QA.md), [Decisions](https://github.com/AtaCanYmc/WhoDisGit/blob/main/docs/design/DECISIONS.md).

## Related pages

[Spectral Atlas](Spectral-Atlas.md) | [Roadmap](Roadmap.md) | [Known Limitations](Known-Limitations.md) | [Changelog](Changelog.md)

# Design Roadmap

Plan for the Spectral Atlas identity of WhoDisGit. Product and engineering milestones are in [ROADMAP.md](ROADMAP.md).

A milestone starts only after the previous one is approved. It is complete only with linked evidence.

| Milestone | Status | Work time |
| :--- | :--- | ---: |
| [U0. Discovery and art direction](#u0-discovery-and-art-direction) | Approved 2026-12-19 | 20 min |
| [U1. Brand and design system](#u1-brand-and-design-system) | Approved 2026-12-19 | 15 to 30 min |
| [U2. Landing page](#u2-landing-page) | Approved 2026-12-19 | 10 to 25 min |
| [U3. Workspace](#u3-workspace) | Approved 2026-12-19 | 25 to 45 min |
| [U4. Developer Constellation](#u4-developer-constellation) | Approved 2026-12-19 | 15 to 30 min |
| [U5. Motion and interaction](#u5-motion-and-interaction) | Approved 2026-12-19 | 10 to 25 min |
| [U6. Mobile and browsers](#u6-mobile-and-browsers) | Approved 2026-12-19, device checks open | 15 to 30 min |
| [U7. Production hardening](#u7-production-hardening) | Approved 2026-12-19, screen reader open | 10 to 25 min |
| [U8. Launch preparation](#u8-launch-preparation) | Approved 2026-12-19, not published | 10 to 25 min |
| [Final polish](#final-polish) | Merged 2026-12-19, device checks open | 25 min |
| [U9. Spectral Identity Card](#u9-spectral-identity-card) | Released in 1.5.0; manual checks open | 20 to 40 min |

Work time means Claude Code working without interruption, estimated from U0. It is a rough guess. Reviews, tests on real devices and screen-reader tests by people come on top.

## Documents

| Document | Content |
| :--- | :--- |
| [Design audit](docs/design/DESIGN_AUDIT.md) | Current interface, findings, functions to keep |
| [Art direction](docs/design/ART_DIRECTION.md) | Concept, explorations, research, evaluation |
| [Brand guidelines](docs/design/BRAND_GUIDELINES.md) | Symbol, wordmark, voice |
| [Design system](docs/design/DESIGN_SYSTEM.md) | Type, color, components, integration |
| [Motion](docs/design/MOTION_SPEC.md) | Timing and the main transition |
| [Data visualization](docs/design/DATA_VISUALIZATION.md) | Constellation, charts, palettes |
| [Accessibility](docs/design/ACCESSIBILITY.md) | Results and gaps |
| [Performance budget](docs/design/PERFORMANCE_BUDGET.md) | Measurements, limits, dependencies |
| [Visual QA](docs/design/VISUAL_QA.md) | Capture method and critique log |
| [Identity card](docs/design/IDENTITY_CARD.md) | Compositions, content, privacy, export, criteria, usability test |
| [Decisions](docs/design/DECISIONS.md) | Choices and open questions |

The prototypes of U0 were removed in U7, because the app replaced them. They remain in the Git history, for example in commit `36c7c26`, and as images in `docs/design/evidence/`.

## Fit with the engineering roadmap

The foundation (A to D) is merged and released as 1.2.0. The new interface builds on its layers and needs no change in `domain`, `services` or `storage`.

| Engineering milestone | Proposal |
| :--- | :--- |
| E. Historical analytics | Independent. Until it exists, the workspace compares two dates only. |
| F. Product design | Replaced by U1 to U3: navigation, virtualization, demo mode, Lighthouse. |
| G. Developer intelligence | After U3, with its components. |
| H. Comparison, I. Repository health | After U7. |
| J. Network intelligence | Terms move to U3, the graph view to U4. Watchlists stay in J. |
| K. Reports and growth | Page metadata moves to U2. Reports stay in K, after U7. |

The owner approved this on 2026-12-19. This table records the previous milestone mapping; the updated product roadmap maps A–K to M0–M10.

How the work lands:

- One branch and pull request per milestone, with Conventional Commits. Release Please sets the versions.
- A push to `main` deploys. U1 changes colors and type of the existing screens, so the live site is never half old and half new inside one screen.
- Business logic moves only if a component must be split. `RepositorySection.tsx` (336 lines) is the first candidate.

## U0. Discovery and art direction

- **Objective:** one approved direction, based on evidence.
- **Scope:** audit, research, three explorations, recommended landing page and workspace, brand, type, color, measurements, this roadmap. No app code.
- **Dependencies:** none.
- **Tasks:** done, as listed in the documents above.
- **Acceptance:** every deliverable exists, prototypes have no axe issues, colors pass AA, the owner decides.
- **Testing:** `capture-app.mjs`, scripts for prototypes and contrast that were removed in U7, Lighthouse.
- **Visual evidence:** `docs/design/evidence/`.
- **Performance:** baseline recorded, no effect on the app.
- **Accessibility:** baseline recorded. Screen readers not tested.
- **Risks:** the direction is judged by its author only.
- **Status:** approved on 2026-12-19.

## U1. Brand and design system

- **Objective:** the app uses the new tokens, type and symbol, with the same layout and functions.
- **Scope:** tokens, fonts, both themes, system theme option, basic components, symbol and icons.
- **Dependencies:** approval of U0, a trademark search for the symbol before launch (owner, open).
- **Tasks:**
  - [x] Build font files from the originals, with `≥` and a fallback font of matching size (`docs/design/tools/subset-fonts.py`)
  - [x] Add `font-src 'self'` to the Content Security Policy
  - [x] Map roles to Tailwind, and replace slate and cyan classes
  - [x] Build button, field, select, choice list, dialog, notice, progress, empty and error states. Tabs use the choice list.
  - [x] Replace favicon, app icons, manifest colors and the GitHub cat as logo
  - [x] Add the system theme option, forced colors and `prefers-contrast: more`
  - [x] Fix D7, D12 and D13 from the audit. D9, D11, D14 and D15 are fixed as well.
- **Acceptance:** no raw palette classes in features, all functions in the audit checklist work, color check runs in CI.
- **Testing:** existing unit and browser tests, axe in both themes, checklist.
- **Visual evidence:** [start](docs/design/evidence/u1-start-dark.webp), [result](docs/design/evidence/u1-result-light.webp), [network](docs/design/evidence/u1-network-light.webp), [changes](docs/design/evidence/u1-changes-dark.webp), [phone](docs/design/evidence/u1-mobile.webp), [forced colors](docs/design/evidence/u1-forced-colors.webp). Before: the `baseline-*` files. `capture-app.mjs` renders all 31 states.
- **Performance:** fonts add 84 KB. JavaScript fell from 85.4 to 81.2 KB gzip. LCP is 0.90 s on simulated mobile, layout shift 0.
- **Accessibility:** no axe issue in 31 states. Forced colors were checked in Chromium emulation only.
- **Risks:** many small class changes can hide a regression. The checklist covers this.
- **Status:** approved on 2026-12-19. The old word "Unfollowers" was replaced in U2, because the landing page and the workspace must use the same names.

## U2. Landing page

- **Objective:** visitors understand the product and can start at once.
- **Scope:** the approved landing page, demo profile, metadata.
- **Dependencies:** U1. Agreement to take metadata from K and demo mode from F.
- **Tasks:**
  - [x] Hero with the figure and the username field
  - [x] Relations, repositories, changes and facts, with labeled demo data
  - [x] Demo profile that opens in the workspace without any request
  - [x] Copy in five languages
  - [ ] Copy reviewed by native speakers (owner, open)
  - [x] Title, description and Open Graph image
  - [x] `robots.txt`: no file added. Crawlers read it only from the root of the domain, where a valid one exists.
  - [x] Give sections 3 to 5 a more distinctive form
- **Acceptance:** analysis starts from the first screen and deep links skip the landing page: met. SEO at least 95: not met, Lighthouse gives 92. The cause is the Content Security Policy, see the [Performance budget](docs/design/PERFORMANCE_BUDGET.md#after-u2).
- **Testing:** browser tests for start, demo and deep links. Five languages at 320 px.
- **Visual evidence:** [dark](docs/design/evidence/u2-landing-dark.webp), [light](docs/design/evidence/u2-landing-light.webp), [phones in four languages](docs/design/evidence/u2-phones.webp), [768 and 1920 px](docs/design/evidence/u2-widths.webp), [demo](docs/design/evidence/u2-demo.webp), [forced colors](docs/design/evidence/u2-forced-colors.webp), [social image](public/social.png). `capture-app.mjs` renders all 53 states.
- **Performance:** 92.1 KB of JavaScript, compressed. The limit is 130 KB.
- **Accessibility:** no axe issue in 53 states. Headings, labels and focus after a change of view are covered by tests.
- **Risks:** without a server, social previews can use only one language. They are in English.
- **Status:** approved on 2026-12-19, with SEO at 92.

## U3. Workspace

- **Objective:** all current functions in the new structure, with correct terms.
- **Scope:** app shell, identity, network with index, changes, repositories, settings, exports, all states.
- **Dependencies:** U1, and the decision on "Unfollowers".
- **Tasks:**
  - [x] Views for network, changes, repositories and profile, with addresses that work on GitHub Pages
  - [x] Index with search, sort, copy, profile link and export, also for all followers
  - [x] Repository table with filters, sort orders and labels
  - [x] Gists, primary language, sources, profile links and contribution chart
  - [x] New terms in five languages (D3, D5, D6)
  - [x] A quota message that tells "used up" from "saved for later" (D4)
  - [x] Virtualize long lists
- **Acceptance:** the checklist is complete, unknown values are never shown as zero, 10,000 accounts scroll smoothly.
- **Testing:** existing tests adapted, plus new ones for views, incomplete data and long lists.
- **Visual evidence:** [network](docs/design/evidence/u3-network.webp), [changes](docs/design/evidence/u3-changes.webp), [repositories](docs/design/evidence/u3-repositories.webp), [profile](docs/design/evidence/u3-profile.webp), [phones](docs/design/evidence/u3-phones.webp), [loading, incomplete and limited](docs/design/evidence/u3-states.webp), [forced colors](docs/design/evidence/u3-forced-colors.webp). `capture-app.mjs` renders all 79 states, with each view and main state in both themes at 390 and 1440 px.
- **Performance:** the workspace loads separately.
- **Accessibility:** focus after analysis, table headers, announced list size.
- **Risks:** largest milestone. Split it into shell, network and repositories if review gets hard.
- **Status:** approved on 2026-12-19 and merged. Settings stay a dialog (decision 18). Screen readers, Safari, Firefox and real phones are not tested.

## U4. Developer Constellation

- **Objective:** the figure works for every real profile and device.
- **Scope:** production version of the figure, selection, profile preview, zoom, transition.
- **Dependencies:** U3. Agreement to take the graph view from J.
- **Tasks:**
  - [x] Put layout in `domain` with tests, and drawing in `features/network`
  - [x] Replace inline style markup, which the security policy blocks
  - [x] Labels for very small discs, limits for very small and very large lists
  - [x] Zoom, pan and reset when marks are too small to hit
  - [x] Loading and comparison sequence tied to real progress
  - [ ] Measure on a mid-range phone, and switch to canvas only if needed. Measured only with a slowed CPU so far, which gave no reason for canvas.
- **Acceptance:** areas match counts within 1%, the result appears without waiting for motion, incomplete data never overlaps.
- **Testing:** unit tests for layout, browser tests for selection, cancel and repeated search.
- **Visual evidence:** [workspace](docs/design/evidence/u4-network.webp), [small profiles](docs/design/evidence/u4-range-small.webp), [large and incomplete ones](docs/design/evidence/u4-range-large.webp), [stills of the comparison](docs/design/evidence/u4-comparison.webp), [recording](docs/design/evidence/u4-comparison.webm), [phones](docs/design/evidence/u4-phones.webp), [forced colors](docs/design/evidence/u4-forced-colors.webp).
- **Performance:** under 16 ms per frame with 1,500 marks on a mid-range phone.
- **Accessibility:** the index gives the same information. Reduced motion shows the final state.
- **Risks:** people may read meaning into positions. The legend must explain the figure.
- **Status:** approved on 2026-12-19 and merged. The open measurement on a real phone moves to U6.

## U5. Motion and interaction

- **Objective:** every change is easy to follow.
- **Scope:** states, view changes, loading, error and empty states.
- **Dependencies:** U4.
- **Tasks:**
  - [x] Apply motion tokens to all components
  - [x] Try View Transitions between landing page and workspace. Kept for the username field and the name of the app only.
  - [x] Review loading, error, empty and cancelled states
  - [x] Confirm or drop the command palette with usage reasons. Dropped, see decision 29.
- **Acceptance:** nothing moves while idle, no interaction waits for an animation, reduced motion covers everything.
- **Testing:** browser tests with reduced motion and interrupted animations.
- **Visual evidence:** [recording](docs/design/evidence/u5-motion.webm) from start page to result and back, [page change](docs/design/evidence/u5-page-change.webp), [states](docs/design/evidence/u5-states.webp).
- **Performance:** no long tasks above 50 ms caused by motion.
- **Accessibility:** announcements do not repeat or interrupt.
- **Risks:** too much motion. Remove before adding.
- **Status:** approved on 2026-12-19.

## U6. Mobile and browsers

- **Objective:** equal quality on phones and in all main browsers.
- **Scope:** touch, safe areas, all ten widths, Safari, Firefox, five languages.
- **Dependencies:** U5. Real iPhone and Android devices (owner).
- **Tasks:**
  - [x] Add WebKit and Firefox to the browser tests
  - [x] Review phone layouts, small phones and landscape
  - [x] Touch selection on the figure, with emulated touch
  - [x] Check dates, numbers, plurals and wrapping in five languages
  - [ ] Check the main flows on a real iPhone and a real Android phone, with VoiceOver and TalkBack (owner)
  - [ ] Measure the figure on a real mid-range phone (from U4, owner)
- **Acceptance:** no overflow from 320 to 2560 px, main flows pass in three engines, touch targets at least 40 px in lists.
- **Testing:** browser matrix, manual checks on two real phones.
- **Visual evidence:** [three engines](docs/design/evidence/u6-engines.webp), [five languages](docs/design/evidence/u6-languages.webp), [landscape](docs/design/evidence/u6-landscape.webp), [Safari on a simulated iPhone](docs/design/evidence/u6-safari-simulator.webp). Device photos are open.
- **Performance:** measured on a real phone.
- **Accessibility:** VoiceOver and TalkBack on the main flows.
- **Risks:** variable font width and curved text can differ in Safari. They match in WebKit and in Safari on a simulated iPhone.
- **Status:** approved on 2026-12-19. The checks on real devices stay open.

## U7. Production hardening

- **Objective:** a release that stays good.
- **Scope:** budgets, regression tests, audits.
- **Dependencies:** U6.
- **Tasks:**
  - [x] Lighthouse limits and bundle limits in CI
  - [x] Visual comparison tests with demo data
  - [x] Accessibility review without a screen reader: 200% text, text spacing, targets, keyboard, axe
  - [ ] Accessibility review with a screen reader (owner)
  - [x] Dependency and license review, with font licenses shipped
  - [x] Final critique and cleanup of prototypes
  - [x] Shorter pages on desktop: the account list has its own scroll area (asked for by the owner)
- **Acceptance:** all budgets met or explained, no critical axe issue, checklist complete.
- **Testing:** full CI, e2e and manual checklist.
- **Visual evidence:** [before and after](docs/design/evidence/u7-before-after.webp), U0 baseline next to the current app.
- **Performance:** limits from the [Performance budget](docs/design/PERFORMANCE_BUDGET.md).
- **Accessibility:** WCAG 2.2 AA review, with open issues listed.
- **Risks:** image comparison is fragile between systems. Both versions are therefore rendered on the same computer. The new CI jobs have not run on GitHub yet.
- **Status:** approved on 2026-12-19. The test with a screen reader stays open.

## U8. Launch preparation

- **Objective:** material for launch and award entries.
- **Scope:** screenshots, social images, case study, recordings, entry texts. No submission.
- **Dependencies:** U7.
- **Tasks:**
  - [x] Product and social images from demo data
  - [x] README banner and final brand guidelines
  - [x] Case study and motion recording
  - [x] Video plan and drafts for award entries
- **Acceptance:** everything shows the released product and no real people.
- **Testing:** claims were compared with the repository documents and the U7 measurements. The app code of release 1.4.0 is the build shown in the material, and the live site was checked after the release.
- **Visual evidence:** [media](docs/launch/MEDIA.md), [case study](docs/launch/CASE_STUDY.md), [drafts for award entries](docs/launch/AWARD_ENTRIES.md).
- **Performance:** images stay out of the app bundle.
- **Accessibility:** alternative texts and captions.
- **Risks:** an award cannot be planned. Entry fees and submissions need separate approval.
- **Status:** approved on 2026-12-19. The material shows release 1.4.0. Nothing was published or submitted.

## Final polish

- **Objective:** close the visual points that U0 to U8 left open.
- **Tasks:**
  - [x] Account names keep clear of the disc labels
  - [x] Both outlines are visible when both lists are the same
  - [x] Larger text from 1,920 px
  - [x] Start page with open options and recent searches
  - [x] Long names in the recent searches
  - [x] Browser tests that depended on the speed of the computer
  - [ ] Checks on real devices and with a screen reader, by the owner: [checklist](docs/design/ACCESSIBILITY.md#checklist-for-the-owner)
- **Visual evidence:** [before and after](docs/design/evidence/final-polish.webp), [critique log](docs/design/VISUAL_QA.md#critique-log-for-the-final-polish).
- **Status:** merged on 2026-12-19 with pull request 70.

## U9. Spectral Identity Card

- **Objective:** an image of a profile that people want to share, and that is true.
- **Dependencies:** final polish. The owner chose "Bearing" on 2026-12-19.
- **Tasks:**
  - [x] Card in three formats and both themes, with incomplete data
  - [x] Saving as PNG and SVG in the browser
  - [x] Dialog with choices and text summary in five languages
  - [x] Tests and size limits
  - [ ] Saving on a real iPhone and Android phone
  - [ ] Usability test
- **Scope, criteria and results:** [Identity card](docs/design/IDENTITY_CARD.md).
- **Visual evidence:** [cards](docs/design/evidence/u9-cards.webp), [dialog](docs/design/evidence/u9-dialog.webp).
- **Risks:** fonts and file saving in Safari on a real iPhone. Cards of other people's profiles.
- **Status:** released in 1.5.0; real-device saving and usability checks remain open.

## P0 regression review

Against the starting checkout (29c51f7), the full five-project Playwright matrix passed 274 tests with 11 conditional skips; the new repository detail dialog passed in all five projects after its contrast correction. All 30 demo/start/settings visual comparisons passed. The real-device, screen-reader and five-participant card usability checks remain open. PR08 adds the explicit observation capture to Changes and history import/export to Settings; native IndexedDB capture, download, restore and deletion pass in all five browser projects. Against released main, 28 of 30 visual comparisons pass. The two Settings differences were inspected and reflect these intended new controls: [desktop evidence](docs/design/evidence/p0-history-settings-desktop.webp) and [phone evidence](docs/design/evidence/p0-history-settings-phone.webp). The visual comparison now recognizes only the exact reviewed Settings source transition, verifies the local-data controls and Close action, and pixel-compares the unchanged Settings sections. All 30 cases pass. With history as the baseline, the original full Settings comparison runs again and all 30 cases pass. Lighthouse performance, accessibility and best practices each scored 100, SEO 92, and CLS 0 on the start page and demo in desktop and mobile modes.

## U10–U16. Intelligence platform design

This extension follows the [product milestones](ROADMAP.md) and [feature catalog](FEATURE_LIST.md). The earlier U0–U9 results and open device checks remain valid. See [architecture](ARCHITECTURE.md), [feasibility](TECHNICAL_FEASIBILITY.md) and [implementation plan](IMPLEMENTATION_PLAN.md). All new work below is planned. Preserve Spectral Atlas typography (Archivo/Geist Mono), semantic theme tokens, restrained geometry, chart colors, progressive motion, and reusable Field, Dialog, Notice, EmptyState and VirtualList. Avoid new visual identity work.

| Design phase | Product milestones / IDs | Proposed UI and acceptance |
| --- | --- | --- |
| U10 Confidence and QA | M0, F01,F02,F04,S01 | Visible observed time, count coverage and source in context; unknown states instead of zero, quota actions near requested feature; close card mobile save and usability checks. |
| U11 History workspace | M1–M2, A01–A04 | Evolve Changes tab into History while supporting existing deep links. Timeline/date selector, save snapshot action, capture settings, baseline label, growth line and changed account lists. Empty history shows current observation and action; gaps have no connecting line. |
| U12 Overview and repo details | M3–M4, B01–B03,R01–R02 | Make Profile an evidence overview with current facts, growth and best projects; retain existing Network default for old links. Repository detail panel offers reasons and provenance per health check, visible unknown and archive states. |
| U13 Compare, watchlist and report | M5–M6, D01,C02,S02 | Compare route with two profile fields, same-period metric table, stacked paired rows on mobile; watchlist from home and profile with last capture; report dialog previews sections and sensitive inclusions before download. |
| U14 Activity and detail | M7–M8, B04,B05,R03–R06,D02,D03,S03,G05,G07,A05 | Calendar heatmap with text/table equivalent, language stacked bars with count/byte toggle and legend, issue/PR series, relative trend deltas. Due capture settings with missed-state explanation. |
| U15 Discovery and graph | M9, C01,C04,G02,G04,G06 | Optional graph subview keeps overlap figure and account list, shows selected nodes and cap; explicit search form and filterable results; organization view indicates visible membership; portfolio preview. |
| U16 Experimental | M10, B06,C03,G03,G08,G09 | Evidence breakdown before optional score, sampled community labels with coverage, clear anomaly thresholds and opt-in insight preview. Usability study required before release. |

### Information architecture

Keep home search, demo, recent profiles and settings. Add watchlist alongside recent profiles when available. Workspace header retains identity, current source time and quota. Primary navigation uses Overview (existing profile), Network, Repositories and History (existing changes); compare is a dedicated route/action and reports a contextual action. Preserve all existing hash routes and back/forward behavior; use descriptive link names for new views. Discovery and organizations become separate entry points after M9, avoiding a crowded main tab bar. Raw mode and export controls remain discoverable.

On desktop use a compact summary row and drill-down sections with room for tables. At narrow widths stack blocks, permit horizontal scrolling only for intrinsically wide charts/tables with focusable containers, offer a readable table/list representation, and keep filters and actions visible. Pair comparison metrics row by row for screen-reader and mobile reading order. Use existing account list virtualization; avoid virtualizing small summaries.

### Visualization and states

- Time series use actual UTC observation coordinates and locale-formatted labels, show missing intervals and selection dates. Provide visible baseline, accessible text/table and keyboard date selection.
- Network overlap stays proportional to valid sets; sampled graph marks explicitly observed directions, not inferred adjacency. Zoom/reset, list parity and no motion dependency.
- Score or health component cards identify measured evidence, heuristic rule/version, input coverage and unknown state; scores are optional and suppressed without sufficient inputs.
- Each asynchronous panel has local loading progress, cancel/retry, empty state for no observations vs unavailable source, throttled state with reset time and partial state with meaningful observed lower bounds. Preserve previous result only with its timestamp and explicit stale label.
- Report preview uses only locally available normalized data, selectors for network identities, dates and sections, counts before export, offline print layout and no hidden external assets.

### Review standards

Use mock fixtures for missing, partial, large, renamed, zero and delayed datasets. Follow prior [design system](docs/design/DESIGN_SYSTEM.md), [accessibility](docs/design/ACCESSIBILITY.md) and [performance budget](docs/design/PERFORMANCE_BUDGET.md). Test both themes, forced colors, reduced motion, all five locales, 320–2560 px, 200% text, focus restoration, keyboard interactions and axe. Keep color supplementary to text/shape. Run real-device touch and screen-reader checks, including VoiceOver and TalkBack, for newly added interactions and outstanding U6/U7/U9 items. Test charts by data mappings and visual fixtures, verify chart values against accessible tables. Capture screenshots of acceptance states before each feature is reviewed. Preserve loading budgets via lazy modules; profile enrichment must not delay the initial network view.

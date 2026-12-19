[← Back to Documentation Index](../README.md) · [Media](MEDIA.md) · [Award entry drafts](AWARD_ENTRIES.md)

# Case Study: Beyond the Username

![Start page: the headline Beyond the username, a username field, and two overlapping discs with one mark per account](media/start-dark.webp)

WhoDisGit shows who follows you back on GitHub, who does not, and what your repositories add up to. It runs in the browser, without an account or a server. This is how it got its current design. All pictures show a fictional profile.

## The problem

Version 1.1 was a dark page of rounded cards, like many developer tools. It also called everyone who did not follow back an "unfollower". That is often false, because the account may never have followed at all. The design and the wording had the same fault: they said more than the data did.

## The idea

Two lists have one natural picture: two discs that overlap. One holds the accounts that follow you, the other the accounts you follow. The areas of both discs and of the overlap match the counts, so every profile has its own outline. Each account is one mark, up to 10,000 accounts.

The name of the direction is Spectral Atlas. It borrows from old star maps: a conjunction is the moment when two bodies meet. The figure is the symbol, the start page, the loading sequence and the main tool. Everything around it stays quiet.

![Network view: the figure with one selected account, crosshairs through its mark, and the list beside it](media/network-dark.webp)

## What we left out

- **A network graph.** One person's follows form a star in which every line leads to the center. Lines add nothing, and GitHub says nothing about links between the others.
- **Meaning in positions.** Where a mark sits inside a region means nothing, and the page says so.
- **Cards, gradients and decorative stars.** Color belongs to the data: patina for "follows you only", copper for "you follow only". Each relation also has its own shape, so color is never the only sign.

## Saying what is not known

GitHub limits how many requests a visitor can make, so a list can be incomplete. The product then shows "Unknown", or a lower bound such as `≥ 12`. It never shows a missing value as zero. Who stopped following appears only when an earlier, complete analysis is stored in the browser.

![Network view with incomplete data: a notice explains which lists are missing, and counts are shown as unknown or as lower bounds](media/partial-dark.webp)

## Two themes, one system

Observatory is carbon, parchment, copper and patina. Atlas is warm paper, ink, vermilion and ocean. Atlas is not an inverted Observatory: its colors were chosen for paper. Headlines use Archivo at a wide setting, and usernames use Geist Mono. Both are served with the site.

![Network view in the light theme](media/network-light.webp)

## Motion

Motion explains a change or answers an action. When a result arrives, the two discs slide together and the shared accounts meet in place. When a visitor opens a result, the form moves from the start page into the header. Nothing moves while the page is idle, except the countdown of a rate limit. People who ask for less motion get none. [Watch the demo](media/demo.mp4) (28 seconds, no sound, [described here](MEDIA.md#recording)).

## On a phone

![Start page on a phone in the dark theme](media/phone-start-dark.webp)

The same figure, with zoom and a generous touch area around each mark. The layout was measured in five languages from 320 to 2,560 px.

## What we measured

Measured on 2026-12-19 with the build after milestone U7, on one Apple M5 Pro:

| Check | Result |
| :--- | :--- |
| Lighthouse, start page and demo | Performance 100, accessibility 100, best practices 100, SEO 92 |
| Largest Contentful Paint, simulated phone | 0.93 s |
| JavaScript for the first view | 93.5 KB gzip |
| Layouts checked in Chromium, WebKit and Firefox | 1,550, 275 of them with text at 200% |
| Browser tests | 229 passed, 11 skipped |
| Figure with 10,000 accounts | Layout in 13.5 ms (measured in U4) |

## What is still open

- No test with a screen reader, on a real phone, or with people with disabilities. Automated checks find only part of all problems, so we claim no WCAG conformance.
- No review of the translations by native speakers.
- No trademark search for the symbol.

## What we learned

1. The honest version of a claim was also the better design. "You follow only" needs no color of alarm.
2. A figure drawn from data needs no decoration around it.
3. Text at 200% broke a layout that had passed every other check. It is now part of the routine.

## Sources

[Art direction](../design/ART_DIRECTION.md), [decisions](../design/DECISIONS.md), [data visualization](../design/DATA_VISUALIZATION.md), [performance](../design/PERFORMANCE_BUDGET.md), [accessibility](../design/ACCESSIBILITY.md), [before and after](../design/evidence/u7-before-after.webp).

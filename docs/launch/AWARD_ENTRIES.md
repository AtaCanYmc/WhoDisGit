[← Back to Documentation Index](../README.md) · [Case study](CASE_STUDY.md) · [Media](MEDIA.md)

# Award Entry Drafts

Drafts only. Nothing was submitted or paid. An award cannot be planned, and entry fees are not refunded, so the owner decides.

## Before submitting

- [ ] The next release is live, and images and texts were compared with it
- [ ] Tested on a real iPhone and a real Android phone
- [ ] Tested with VoiceOver, or the gap is stated
- [ ] Trademark search for the symbol
- [ ] Translations read by native speakers
- [ ] Fee, terms and the rules for the use of AI read on the day of the entry
- [ ] Credits confirmed by the owner

## What Awwwards asks for

Read on 2026-12-19 on the pages for [questions](https://www.awwwards.com/faqs), [evaluation](https://www.awwwards.com/about-evaluation) and [terms](https://www.awwwards.com/terms).

| Topic | Stated there |
| :--- | :--- |
| Jury | Design 40%, usability 30%, creativity 20%, content 10% |
| Honorable Mention | Jury score of 6.5 or more. The questions page also asks for a user score of 6.5. |
| Images | Main picture of 1,600 by 1,200 px. More pictures and videos are possible, and videos are recommended. |
| Refund | None after the entry. A legal right of withdrawal can apply. |
| Fee | Not stated on these pages |

The official rules of CSS Design Awards were not found by search. Read them on its site before an entry.

## Entry texts

**Name:** WhoDisGit

**Address:** `https://atacanymc.com.tr/WhoDisGit/`

**One line:** See who follows you back on GitHub, drawn as two discs that overlap.

**Short, for a limit of about 300 characters:**

> WhoDisGit draws your GitHub network as two overlapping discs. Areas match the counts, and every mark is an account. It runs in the browser, without an account or a server, and says "unknown" when data is missing.

**Long:**

> Who follows you back on GitHub? Most tools answer with a list and call everyone else an unfollower. WhoDisGit draws two discs: the accounts that follow you, and the accounts you follow. The areas match the counts, so each profile has its own outline. Select a mark to see who it is.
>
> The design borrows from star maps. The dark theme, Observatory, uses carbon, copper and patina. The light theme, Atlas, uses paper, ink and vermilion. Color and shape belong to the data, and motion only explains a change.
>
> Incomplete data is marked, and a missing value is never shown as zero. There is no server, no tracking and no sign-up. The demo shows a fictional profile and sends no request to GitHub.

**By criterion:**

| Criterion | What to point to |
| :--- | :--- |
| Design | One figure as symbol, start page and tool. Two themes with their own colors. |
| Usability | Result after one field. Keyboard operation, five languages, text at 200%. |
| Creativity | Areas computed from the counts. Discs that meet when the result arrives. |
| Content | Wording that claims only what the data shows. |

**Technology:** React, TypeScript, Tailwind CSS, Vite, SVG. No animation or chart library.

**Pictures, in this order:** [start-dark](media/start-dark.webp), [network-dark](media/network-dark.webp), [network-light](media/network-light.webp), [partial-dark](media/partial-dark.webp), [phone-start-dark](media/phone-start-dark.webp), and the [recording](media/demo.mp4).

**Credits:** to be confirmed by the owner. The fonts are Archivo and Geist Mono, both under the Open Font License. The icons are from Lucide. Parts of the design and code were made with an AI assistant, as the commits show. Say so if the entry asks.

## Do not write

- "Award-winning", "nominated" or user numbers
- "WCAG compliant" or "tested on all devices"
- "Shows who unfollowed you", without the condition of an earlier analysis
- Anything that suggests a link to GitHub, the company

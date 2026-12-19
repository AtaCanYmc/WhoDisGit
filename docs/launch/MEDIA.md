[← Back to Documentation Index](../README.md) · [Case study](CASE_STUDY.md) · [Award entry drafts](AWARD_ENTRIES.md)

# Launch Media

All files show fictional data and the real interface. They show release 1.4.0 and were made on 2026-12-19. After a later release, make them again.

The final polish after 1.4.0 changes these files, so renew them once it is released: `network-dark.webp`, `demo.mp4` from 0:11, and the network images of the README and the wiki. They show a chosen account, whose name and crosshairs are drawn differently now. The other images show screens below 1,920 px without open options and stay correct.

To make them again, after `npm run build`:

```bash
npx vite preview --port 4180 --strictPort
```

```bash
node docs/design/tools/capture-launch.mjs
```

This also renews the images of the README and the wiki. `docs/design/tools/social-image.mjs` makes `public/social.png`. The files in `media/` are not part of the app.

## Images

Desktop images are 1,600 by 1,200 px, phone images 780 by 1,688 px.

| File | Alternative text | Caption |
| :--- | :--- | :--- |
| [start-dark](media/start-dark.webp) | Start page in the dark theme: the headline Beyond the username, a username field, and two overlapping discs with one mark per account | The figure is drawn from data, here from a fictional profile. |
| [start-light](media/start-light.webp) | The same start page on warm paper, with ink and vermilion | Atlas, the light theme, has its own colors. |
| [network-dark](media/network-dark.webp) | Network view with one selected account, crosshairs through its mark, and the list of accounts beside the figure | Every mark is one account. |
| [network-light](media/network-light.webp) | Network view in the light theme: 74 accounts you follow only, 136 that follow you only, 112 both ways | Areas match the counts. |
| [changes-dark](media/changes-dark.webp) | Changes view: two accounts that no longer follow, three new followers, since November 2 | Shown only when there is an earlier analysis to compare with. |
| [repositories-light](media/repositories-light.webp) | Repositories view: totals and a table with a bar for the stars of each repository | Search, filters and exports. |
| [partial-dark](media/partial-dark.webp) | Network view with a notice about incomplete data, and counts shown as unknown or as lower bounds | What is not known is not shown as zero. |
| [phone-start-dark](media/phone-start-dark.webp) | Start page on a phone: the figure above the headline and the form | Screen of 390 by 844 px. |
| [phone-network-light](media/phone-network-light.webp) | Network view on a phone in the light theme | Screen of 390 by 844 px. |
| [social.png](../../public/social.png) | WhoDisGit, Beyond the username, with a part of the figure | Preview for links, 1,200 by 630 px. |

## Product launch video

[Watch on YouTube](https://youtu.be/l21Cq_gH0Co): 90 seconds, 1,920 by 1,080 px, with English narration. Recorded from the deployed browser interface using the fictional demo profile.

Local source files in `brag-output/`:

- [brag.mp4](../../brag-output/brag.mp4) and [brag.jpg](../../brag-output/brag.jpg): 16:9 launch video and cover image.
- [whodisgit-shorts.mp4](../../brag-output/whodisgit-shorts.mp4) and [whodisgit-shorts.jpg](../../brag-output/whodisgit-shorts.jpg): vertical cut and cover image.
- [brag-plan.md](../../brag-output/brag-plan.md): storyboard and integrity notes.

## Recording

[demo.mp4](media/demo.mp4): 28 seconds, 1,280 by 800 px, no sound. The ring that stands for the pointer was added for the recording. Nothing else was added, cut or sped up.

| Time | What happens |
| ---: | :--- |
| 0:00 | The start page. The pointer opens the demo profile. |
| 0:03 | The form moves into the header. The two discs slide together until the shared accounts meet. |
| 0:06 | "Both ways" is chosen: the 112 shared accounts stay bright. |
| 0:08 | "You follow only" is chosen: 74 accounts. |
| 0:11 | One account is shown in the figure, with crosshairs. |
| 0:15 | Changes: two accounts no longer follow, three are new. |
| 0:18 | Repositories: totals and a table with bars for stars. |
| 0:21 | Profile: details of the fictional account. |
| 0:24 | Back to the network. |

## Video plan

A longer film of 45 to 60 seconds, if the owner wants one. Every scene is recorded from the released app with the demo profile. It has no voice, so the text on screen must carry it. It needs captions in the file and the description above updated.

| Scene | Seconds | Picture | Text on screen |
| ---: | ---: | :--- | :--- |
| 1 | 5 | One mark, then the whole figure | Every mark is an account. |
| 2 | 8 | Discs slide together | Who follows you. Who you follow. |
| 3 | 8 | The three groups, one after the other | A follow has a direction. |
| 4 | 8 | Incomplete data | What is not known is not shown as zero. |
| 5 | 8 | Changes | Compare with your own earlier analysis. |
| 6 | 6 | Both themes on the same view | Observatory and Atlas. |
| 7 | 5 | Phone | In five languages. |
| 8 | 5 | Symbol, address | Beyond the username. |

Music needs a license that covers the use. No flashes, and no more than one movement at a time.

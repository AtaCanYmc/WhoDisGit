[← Back to Documentation Index](../README.md) · [Design roadmap](../../DESIGN_ROADMAP.md)

# Design Decisions

Proposed and approved by the owner on 2026-12-19.

| # | Decision | Reason | Rejected |
| :--- | :--- | :--- | :--- |
| 1 | The constellation is two overlapping discs with exact areas | Every part has a meaning, and every profile looks different | Force graph: its position and lines would suggest links the data does not contain |
| 2 | SVG with one path per relation | 17 elements at any size, 3.5 KB | Canvas, D3, Sigma.js, Three.js |
| 3 | One type family, ranked by width | Hierarchy without a second family | Serif headlines, Space Grotesk, Geist |
| 4 | Conjunction symbol and plain wordmark | Same shape as the product figure | `who.dis.git_`, question mark, graduated rim |
| 5 | Landing from A, workspace from B, network from C | Each solves a different task | One layout for all |
| 6 | Accent values darkened in the light theme | WCAG AA | The brief's values for text and buttons |
| 7 | Copper and patina mean follow direction | Color carries information | Accent color on unrelated charts |
| 8 | "You follow only" replaces "Unfollowers" | The old word claims something the data cannot show | Keeping the search-friendly word in the interface. It can stay in the page description. |
| 9 | No animation library and no scroll effects | Nothing in the plan needs them | Motion, GSAP |
| 10 | No command palette and no Storybook | Too few destinations and components | Building both in advance |
| 11 | The token field moves out of the first screen | It is optional and alarms new users. It appears in settings and when the limit is near. | Keeping both fields side by side |
| 12 | Timeline with more than two points waits for milestone E | The app stores one baseline per user | A chart with invented points |
| 13 | Colored dots for programming languages are gone | The name is next to them, and GitHub's colors clash with the palette and fail contrast on one theme or the other | Keeping 19 fixed colors |
| 14 | Profile links in the account list show only an icon, with a spoken label | The wide button cut off most usernames | Four narrow columns with truncated names |
| 15 | The token and the remembered name are behind "Token and options" on the landing page, not in the settings | One place before and after an analysis, next to the field they belong to | Moving them into the settings dialog, as decision 11 planned |
| 16 | Demo accounts have no links and drawn avatars | A made-up name could belong to a real account, and the demo must not send a request | Links to GitHub that lead nowhere or to strangers |
| 17 | Social previews are in English | Networks read one static page, and English reaches the most people | Turkish, the default language of the app |
| 18 | Settings stay a dialog | They apply to every view and to the landing page, and closing them returns to the same place | A settings view, as planned in U3 |
| 19 | Views use the part of the address after `#` | It works on GitHub Pages without a server rule, and the browser never sends it, so the host does not see the username | Paths with a `404.html` redirect |
| 20 | Own list virtualization of about 90 lines | The rows have one height, and the list scrolls with the page | A virtualization package |
| 21 | Repositories show 100 rows first, then all on request | A table with rows of different height cannot be virtualized simply | Pages |
| 22 | The figure has no grid and no grid references | They invite people to read a meaning into positions. Selecting an account shows it with crosshairs instead. | The lettered frame of the prototype |
| 23 | Marks slide with their disc and meet in place | Both discs already have each shared account at its final spot, so CSS can move two groups. It works for any number of accounts. | Pairing marks and moving each one, as in the prototype, limited to 1,500 |
| 24 | Above 10,000 accounts one mark stands for several, and marks cannot be selected | Single marks would be smaller than a pixel on phones. The list still has every account. | Canvas or WebGL |
| 25 | Page scrolling is never taken over for zooming | Zoom has buttons, and they appear only when marks are crowded | Zooming with the mouse wheel |
| 26 | Between start page and workspace only the username field and the name of the app move | Browsers ignore presses on everything that is part of a view transition. Fading the whole page made every link dead for about 430 ms. | Cross-fade of the page, and a button that travels with the field |
| 27 | No transition from the loading figure to the result | The discs do not line up, so it added a ghost image, and the result had to wait for a snapshot of the page | Moving the figure as one part |
| 28 | Views change at once | The tab shows where you are, and the content is what people came for | Fading or sliding the content |
| 29 | Still no command palette (confirms 10) | There are four views, each one press away, one search field and one settings button. The app has no usage data that would show a need, and collects none. | A palette for five destinations |
| 30 | A phone on its side gets two columns | There is no height for figure, headline and form below each other | One column that hides the form below the first screen |
| 31 | Counts are written as "Stars: 1" instead of "1 star" | One text is correct for every number in all languages | Plural rules with two texts per count and language |
| 32 | Selects have their own arrow | Safari ignores the height of native ones. The list that opens is still the one of the system. | A custom list, which needs its own keyboard and touch handling |
| 33 | On desktop the account list scrolls in its own area (changes 20) | The page stays short, the figure and the footer stay within reach | Scrolling with the page, which made pages of 67,000 px. Phones keep it, because scroll areas inside a page are awkward there. |
| 34 | Visual comparison builds both versions on one computer | No reference images in the repository, no differences between systems | Stored images for one system |
| 35 | The prototypes are removed | The app replaced them. Git history and evidence images keep them. | Maintaining a second copy of the design |
| 36 | From 1,920 px the root text size grows | One rule scales text, spacing and targets together, and respects the text size of the browser | Larger sizes for single styles, which need an exception in every component |
| 37 | Equal lists share one outline in two colors | The areas stay exact | Moving or shrinking one disc, which would show a difference that does not exist |
| 38 | Tests of movement set the clock themselves | The number of frames depends on the computer. The old test failed in 11 of 100 runs under load. | Fewer expected steps, or repeating failed tests |
| 39 | The card is the composition "Bearing" | The figure carries the numbers, so it needs no legend and is not decoration | Plate, Eclipse |
| 40 | Card fonts are a file of their own instead of read from the site | The security policy stays as it is | Allowing `connect-src 'self'`, which saves 85 KB for those who save a card |
| 41 | Labels on the card are neutral | Other people read it. "You follow only" would mean the reader. | The labels of the Network view |

The trademark search for the symbol is still open and needed before launch.

[← Back to Documentation Index](../README.md) · [Design roadmap](../../DESIGN_ROADMAP.md)

# Accessibility

Target: WCAG 2.2 AA. Automated results find only part of all problems and do not prove conformance.

## App after U7

| Check | Result |
| :--- | :--- |
| Text at 200% (WCAG 1.4.4), 275 layouts from 640 px | No sideways scrolling, no cut-off text. Before, the start page broke on desktop, because the wide layout ignored the text size of the browser. |
| Text spacing (WCAG 1.4.12), five languages, desktop and phone | No cut-off text |
| Account list on desktop | Scrolls in its own area. Tab still walks through it, and the focused row stays visible, tested in three engines. |
| Axe in every view and the settings, three engines | No issues, tested |
| Lighthouse accessibility, start page and demo | 100. CI fails below 100. |
| Screen reader and real phones | Not tested |

## App after U6

| Check | Result |
| :--- | :--- |
| Axe, same rules, 85 captured states | No issues |
| Axe in every view and the settings | No issues in Chromium, WebKit and Firefox, tested |
| Targets, 85 layouts per language in three engines | At least 24 px everywhere, and 40 px in lists and in the repository list on phones |
| Orientation | The installed app may be turned (WCAG 1.3.4). Before, the manifest fixed it upright. |
| Keyboard in WebKit | Long lists and dialogs work with Option and Tab, which Safari needs for buttons and links |
| Safari, simulated iPhone 17 Pro | Start page and demo work by touch in both orientations. Focused fields do not zoom the page. |
| Screen reader and real phones | Not tested |

The filters of the repository view were 21 px high in Safari, because it ignores the height of native selects.

## App after U5

| Check | Result |
| :--- | :--- |
| Axe, same rules, 85 captured states | No issues |
| Reduced motion | No transition, animation or page transition runs in a full pass through the app, tested |
| Analysis | One status message at the start and one at the end, tested. Before, every loaded page was announced. |
| Rate limit | Interrupts only when there is no result. The countdown is silent. |
| Selected account, copied name, deleted data | Announced. The last two were silent before. |
| Screen reader | Not tested with a real one |

Status messages are now always in the document, because screen readers can miss one that appears together with its text.

## App after U4

| Check | Result |
| :--- | :--- |
| Axe, same rules, 83 captured states | No issues |
| Figure | Has a text summary. Every account, its relation and a button to show it are in the list. |
| Selection | Announced as a status message. Focus stays on the pressed button. |
| Panning | Pressing a place centers it, so dragging is never required (WCAG 2.5.7) |
| Reduced motion | The comparison is skipped, tested |
| Forced colors | Discs, marks and labels use system colors |

The list now starts below the figure on phones. A test showed that it had no rows until it was scrolled near the screen, so the Tab key skipped it. The first and last rows now always exist.

## App after U3

| Check | Result |
| :--- | :--- |
| Axe, same rules, 79 captured states | No issues |
| Axe in every view and the settings, two themes, two screen sizes | No issues, tested in `e2e/app.spec.ts` |
| Lighthouse accessibility, landing page and demo | 100 |
| Sideways scrolling at 320 px, four views, five languages | None, tested |
| Focus after an analysis | Moves to the profile name, the `h1` |
| Long lists | Each item reports its position and the size of the list. Focus stays in the list even when Tab is faster than scrolling. Both tested. |
| Repository table | Real headers, `aria-sort` on the sorted column, table roles kept in the stacked phone layout |
| Forced colors | The current view and the selected group stay visible in Chromium emulation |

A screen reader can read only the rows near the screen. The others appear while the reader moves through the list, and search finds any account.

## App after U2

| Check | Result |
| :--- | :--- |
| Axe, same rules, 53 captured states | No issues |
| Lighthouse accessibility, landing page | 100 |
| Sideways scrolling, 320 to 2560 px | None |
| Text wider than its box at 320 px, five languages | None, tested in `e2e/app.spec.ts` |
| Focus after opening or leaving the demo | Moves to the content, or to the username field |
| Forced colors | The figure and headline use system colors, tested in Chromium emulation |

The figures have a text description with the three counts. The label under the pointer is extra: the workspace lists hold the same information. On phones the figure comes before the headline in the reading order.

## App after U1

| Check | Result |
| :--- | :--- |
| Axe, same rules, 31 captured states | No issues |
| Lighthouse accessibility, start screen | 100 |
| Sideways scrolling, 320 to 2560 px | None |
| Smallest target | 24 px or more. The 20 px checkbox sits in a larger label. |
| Color pairs | Tested in CI by `src/theme.test.ts` |
| Forced colors | Rendered in Chromium emulation, selection stays visible |

## App before U1

| Check | Result |
| :--- | :--- |
| Axe, WCAG 2.0 to 2.2 A and AA plus best practices, 31 captured states | One issue type: `target-size` on the remove button of recent searches (7 by 12 px) |
| Lighthouse accessibility, start screen | 100 |
| Keyboard, first 14 stops | Logical order, visible focus on each |
| Sideways scrolling, 320 to 2560 px | None |
| Elements under 44 px | 196 of 202 on the result page. Allowed at level AA, uncomfortable for touch. |

## Prototypes

| Check | Result |
| :--- | :--- |
| Axe, WCAG 2.0 to 2.2 A and AA, 42 renders | No issues |
| Text outside the viewport | None, after a fix for the German headline |
| Targets under 24 px | None |
| Keyboard, first 15 stops of the workspace | Logical order. Enter on an index entry selects it on the map. |
| Color pairs | All pass, see [Design system](DESIGN_SYSTEM.md) |

Axe does not judge text inside SVG. Curved labels were therefore set in the text color.

## Not tested

- VoiceOver, NVDA, TalkBack or any other screen reader
- Real phones
- Safari on a real device
- Forced colors in a real Windows contrast theme
- People with disabilities

## Checklist for the owner

About 40 minutes. Use the live site and the demo profile. Write down the device, the system version and what happened. Until this is done, do not claim support for screen readers or real phones.

**iPhone with Safari, and an Android phone with Chrome**

- [ ] Start page: no text is cut off, and the keyboard does not cover the field or zoom the page
- [ ] Open the demo. The discs slide together without visible stutter.
- [ ] Tap a mark. The right account appears, and its name covers no label.
- [ ] Zoom in, drag with one finger, then scroll the page outside of the figure
- [ ] Scroll the account list quickly. No empty rows stay behind.
- [ ] Turn the phone. Nothing is under the camera or the home bar.
- [ ] Set the largest text size of the system, and go through all four views
- [ ] Create a card in each format and save it as PNG. The picture has the right fonts and opens in Photos or Files.

**VoiceOver on iPhone or Mac, TalkBack or NVDA**

- [ ] The figure is read once, as one image with its counts
- [ ] Links and buttons have names that make sense without seeing the page
- [ ] Choosing a group announces the number of accounts shown
- [ ] "Show in figure" announces the account and its relation
- [ ] The list says how many entries it has, and moving through it does not jump
- [ ] The settings keep the focus inside, and closing returns to the button
- [ ] An unknown username is announced as an error
- [ ] Incomplete data is read as "Unknown", not as zero
- [ ] The preview of the card is read once, with all its values, and saving is announced

**Windows contrast theme, if available**

- [ ] Pressed buttons, focus and the three kinds of marks can be told apart

## Requirements for later milestones

1. The index of accounts stays next to the figure. It is the accessible version, not a fallback.
2. Progress is announced per stage, not per page.
3. Unknown relations are words, not a dash alone.
4. Every page of the app has one `h1` and sections with headings.
5. The long index needs virtualization that keeps keyboard order and announces its size.
6. Focus moves to the result heading after an analysis the user started.

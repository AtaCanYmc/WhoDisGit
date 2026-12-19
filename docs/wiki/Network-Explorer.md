# Network Explorer

The Network view is the default workspace screen. It combines the conjunction figure with an account browser so every account in the figure also exists as a row in a searchable list.

![Network workspace in the dark theme with a selected account, crosshairs and preview bar](assets/demo-selected-dark.webp)

## Groups

The account browser has up to five groups, listed from the most specific to the full lists:

| Group | Meaning | Data needed | Export file name part |
| :--- | :--- | :--- | :--- |
| You follow only | Accounts in Following that are not in Followers | Complete followers list | `not-following-back` |
| Fans | Accounts in Followers that are not in Following | Complete following list | `fans` |
| Mutuals | Accounts present in both lists | Any listed matches are real; completeness flag reports whether more could exist | `mutuals` |
| Followers | Every loaded follower | Complete flag from followers dataset | `followers` |
| Following | Every loaded followed account | Complete flag from following dataset | `following` |

The product avoids the word "Unfollowers" in the interface. "You follow only" describes the current relationship, not a past event. GitHub does not provide unfollow history. Without a local baseline there is no evidence an account ever followed you.

## Counts and completeness

Each group button shows a count. Complete groups show an exact count. Partial groups use a count format that communicates a lower bound. If a group cannot be computed because a prerequisite list is partial, the button shows "Unknown" and the panel explains that the relationship is unavailable.

| Situation | Result |
| :--- | :--- |
| Followers complete, following complete | All five groups exact; mutual count exact |
| Followers partial, following complete | Fans exact, mutuals lower bound, "you follow only" unavailable, followers count lower bound |
| Followers complete, following partial | "You follow only" exact, mutuals lower bound, fans unavailable, following count lower bound |
| Both partial | Mutuals lower bound of listed matches; both directional groups unavailable |

The full rules live in `computeRelationships` in `src/domain/relationships.ts`. Matching uses numeric GitHub IDs. Logins are a fallback only when an ID is missing, because logins can change and be reused.

## Searching, sorting and row actions

The browser provides:

- A search field that filters by login, case-insensitive substring match.
- An A to Z / Z to A sort toggle on login.
- A status line showing the number of visible accounts out of the group count.
- Copy username, which shows a check mark briefly.
- A profile link for each account, rendered only for safe `http` or `https` URLs without credentials.
- A locate button in the row when the figure can show individual marks for every account. It selects the account in the figure, scrolls the figure into view and draws crosshairs. It is disabled when lists are partial or when one mark stands for several accounts.

Long lists use windowed rendering. Only the rows near the screen exist in the document, so a 10,000 account list stays responsive. Rows report their position and list size to assistive technology, and focus follows items even when tabbing faster than scrolling. The row count shown is always the full filtered count, not the number currently mounted.

## Selecting a group

Choosing a group:

- Fades marks outside that relation in the figure. If no group has been chosen yet, all relations are shown at full strength.
- Shows the group's description under its heading where one is defined.
- Switches the exported data to that group and the export file name to include the group id and login.

The default selected group is "You follow only" even though the figure initially highlights nothing, so the list is populated immediately.

## Selecting and locating accounts

Selecting an account from the list or by pressing its mark sets the selected account. A preview bar appears under the figure with:

- The account avatar, or a drawn avatar in the demo.
- Login in monospace.
- The relation description when the account belongs to a known relation region.
- Copy username, open profile and close controls.

In the figure, the selected mark gets crosshairs to the edges of the frame and a login label. Hovering with a mouse shows the nearest mark label within a 24-pixel reach. Touch and keyboard users select through the list, so every action has a non-drag path.

Selecting a mark also selects the matching group in the list and keeps the list and figure on the same account. Clicking empty space clears selection. In the demo, avatars are drawn locally and there is no external profile link.

## Zoom and pan

Zoom controls appear only when marks are closer than 14 pixels at the current scale. Zooming continues until the spacing reaches 28 pixels, after which the controls clamp at the maximum. Controls are Zoom in, Zoom out and Reset.

When zoomed:

- Dragging pans the figure after a 5-pixel movement threshold.
- Pressing a point centers the view there, so dragging is never required for keyboard or motor accessibility.
- A mark press selects the mark or clears selection if the press hits empty space.
- Page scrolling is never captured for wheel zoom.

## Empty and edge states

- A profile with no followers or followed accounts and no partial data shows text instead of an empty figure.
- Groups with zero visible rows show an empty state with a search-specific or group-specific message. A partial group shows a partial-data message instead.
- If a search has no match, the empty state lists no users and offers no match message; clearing the field restores rows.
- Completeness notices above the workspace list which datasets are partial and why, including budget saved for other lists.

## Exporting

The export buttons in the browser export the visible filtered and sorted rows of the selected group in CSV, JSON, Markdown or NDJSON. They are disabled when there are no visible rows. Columns for accounts are Username, Profile URL and Avatar URL. See [Data Exports](Data-Exports.md).

## Related pages

[Conjunction Visualization](Conjunction-Visualization.md) explains the figure geometry and interaction in depth. [Profile Analysis](Profile-Analysis.md) describes the profile heading. [Snapshot and Changes](Snapshot-and-Changes.md) covers the baseline comparison.

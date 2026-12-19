# State Management

WhoDisGit has no global state library and no server cache framework. State lives where it is owned: one analysis controller hook, one preferences hook, one router in the dashboard shell, and local component state for filters, search and selection. Derived values are recomputed from datasets and never stored.

## Ownership map

| State | Owner | Lives where |
| :--- | :--- | :--- |
| Analysis state machine (`idle`, `loading`, `error`, `success`) | `useAnalysis` in `src/features/analysis/useAnalysis.ts` | React state in hook |
| Abort controller for current analysis | `useAnalysis` ref | Memory |
| API client and ETag cache per token | `useAnalysis` ref | Memory |
| Route (`home`, `demo`, `profile`) | `Dashboard` | React state synced with `popstate` |
| Raw mode (`?raw=1`) | `Dashboard` | React state from query |
| Username field | `Dashboard` | React state |
| Token | `Dashboard` | React state, memory only |
| Remember username checkbox | `Dashboard` | React state plus `whodisgit_username` on submit |
| Recent searches | `Dashboard` | React state loaded from `whodisgit_recent` |
| Startup notices | `Dashboard` | React state from main startup checks |
| Settings dialog open | `Dashboard` | React state |
| Theme choice and language | `usePreferences` | React state plus storage |
| Current view selection, figure highlight, selected account | `NetworkView` / `NetworkFigure` | Local component state |
| Account search and sort | `AccountBrowser` | Local component state |
| Repository filters and show all toggle | `RepositoriesView` | Local component state |
| Settings local-data messages | `LocalDataSection` | Local component state |
| Snapshot diff and baseline status | `compareWithBaseline` result stored in analysis success state | Held with analysis, not persisted |

## Analysis state machine

`useAnalysis` exposes `run(username, token, onSuccess)`, `cancel()`, `showDemo(analysis, diff)` and `saveBaseline()`.

```text
idle
  -> run -> loading with progress
       -> success with analysis, history, isDemo false
       -> error with kind, status, resetAt
       -> cancel or new run -> idle or new loading
  -> showDemo -> success with isDemo true
```

Key behaviors:

- A new `run`, `cancel`, `showDemo`, navigation home or unmount aborts the previous controller. A result arriving after abort is ignored, so a stale response can never replace a newer one.
- The username is trimmed and a leading `@` is removed. Empty input produces `missing_username` without a request.
- A client is reused while the token is unchanged. A new token creates a new client, resetting ETag cache and quota for the new identity.
- Progress updates are guarded by the abort signal. After success, `compareWithBaseline` runs and the result is stored in the success state. `onSuccess` updates recent searches and remembered username.
- `saveBaseline` does nothing for a demo state. For real results it calls `storeAsBaseline` and updates only the baseline status.
- Demo data uses the same success state shape so every view works, but `isDemo` is true and `showDemo` never writes storage or makes a request.

## Router and focus

`Dashboard` parses the initial route once and listens for `popstate` to update view on Back and Forward. View links call `pushRoute`, which updates the URL hash and local route state without refetching the same profile. A different profile in the address triggers a new analysis with the current in-memory token.

Focus handling:

- After analysis success, focus moves to the profile heading `h1` only when focus is on body or the main container, so a field in use is not disturbed.
- Moving between home and workspace moves focus to the username field or main container.
- Changing view scrolls the document to top.

## Preferences state

`usePreferences` loads the saved theme choice and language once. It subscribes to `prefers-color-scheme` via `useSyncExternalStore`, so system theme changes apply live when the choice is System. A layout effect toggles the `.dark` class and updates `color-scheme` and `theme-color` metas; another effect sets `document.documentElement.lang`.

Theme and language choices are persisted only on explicit user action. Setting theme to System removes the saved key. Language saves on every explicit choice. If a saved write is blocked by storage permissions, the in-memory choice still applies for the session.

## Derived data

`ResultView` computes relationships with `useMemo` from the analysis datasets. Repository metrics, filters, visible rows, available years and star bar scale are also memoized from loaded items. No relationship set, metric or filtered list is written to storage. Snapshots store identities only.

The HTML document title and description are updated from translations for the current view and language.

## Lazy result chunk

`ResultView` is loaded with `React.lazy` and a dynamic import. `Dashboard` starts the import as soon as an analysis begins, in parallel with the data, so the chunk is ready when the result renders. While loading a result chunk, a placeholder reserves viewport height to avoid footer layout shift. `LoadErrorBoundary` catches a chunk or render error and explains the failure while keeping the profile heading visible.

## Demo boundaries

`showDemo` aborts any running real analysis and sets a success state with `isDemo: true`. UI checks `isDemo` to:

- Show the demo notice and exit button.
- Hide snapshot save actions or make them no-op.
- Use fictional data with drawn avatars and no external links.

`NetworkFigure` tracks the analysis objects that already played the comparison animation in a module-level `WeakSet`, so revisiting a view does not replay motion.

## Related pages

[Architecture](Architecture.md) | [Routing and Deep Links](Routing-and-Deep-Links.md) | [Storage and Snapshots](Storage-and-Snapshots.md) | [Snapshot and Changes](Snapshot-and-Changes.md) | [Interactive Demo](Interactive-Demo.md)

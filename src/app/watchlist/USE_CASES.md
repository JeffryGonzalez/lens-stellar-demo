# Watchlist — Use Cases

Onboarding reference for the watchlist feature. Each section walks one user-visible
scenario from the click (or mount) through the store, network, and back to the UI.

All scenarios are coordinated by a single NgRx Signal Store (`watchlist-store.ts`)
that owns two entity collections — `shows` and `episodes` — and exposes a joined
read model called `shows` (a computed `ShowWithEpisodes[]`).

---

## 1. Loading the watchlist

**Where it starts:** A user navigates to the watchlist route. The `Watchlist`
component injects `watchlistStore`, which fires its `onInit` hook on first
construction.

**Flow:**

1. `withHooks.onInit` (`watchlist-store.ts`) calls `_loadShows()` and
   `_loadEpisodes()` concurrently. They are independent fetches — neither awaits
   the other.
2. Each loader sets its respective `*Loading` flag to `false` in a `finally`
   block, regardless of success or failure.
3. As each response lands, `setEntities` populates that collection.
4. The `shows` computed (`ShowWithEpisodes[]`) is the primary read model. It
   builds a `Map<showId, Episode[]>` from the episodes collection and joins it
   onto each show, also computing `watchedCount` per show.

**What the UI shows during the load:**

- While `showsLoading()` is `true`, the template renders three skeleton cards
  (it is the load gate — no shows means nothing to render).
- Once `showsLoading()` flips to `false` but `episodesLoading()` is still
  `true`, each show card renders with two narrow skeleton lines in place of its
  episode list.
- When both are `false`, episodes appear under their shows.

**Things to know:**

- The two loads are *not* sequenced. If episodes resolves before shows, the
  episodes are stored and become visible only when shows resolves (because the
  template iterates `store.shows()`).
- The `/api/episodes` endpoint returns *all* episodes for *all* shows in one
  payload — there is no per-show fetch.

---

## 2. Adding a show

**Where it starts:** The "Add a show" form at the top of the page. The user
fills in title, year, and creator, then clicks **Add**. `Watchlist.submit()`
calls `store.addShow({ title, year, creator })` and clears the form fields.

**Flow:**

1. `addShow` generates a temporary id with `tempId = -Date.now()` (negative on
   purpose — server-issued ids are positive, so the sign distinguishes
   in-flight rows from confirmed ones).
2. An optimistic `Show` is inserted into the `shows` collection immediately via
   `addEntity`. The UI re-renders with the new card visible.
3. `POST /api/shows` is sent with the form payload.
4. **On success (`res.ok`):** the temp entity is removed and the server-issued
   entity (with its real id) is added in its place.
5. **On failure (network or non-2xx):** the temp entity is removed. No retry,
   no error toast — the show simply disappears from the list.

**What the UI shows:**

- A pending show is rendered with `opacity-60` and a yellow `pending` badge in
  place of the normal `show {id}` chip. Both are gated on `show.id < 0`.
- Once reconciliation completes, the badge becomes the real id and the opacity
  returns to full.

**Things to know:**

- The temp id is replaced via `removeEntity` + `addEntity` (not `updateEntity`),
  so the new row's position in insertion order changes from "where the temp
  was" to "end of list."
- `tempId = -Date.now()` is unique within a tab at millisecond resolution but
  not safe for two `addShow` calls fired in the same millisecond.
- Failed adds are silent. There is no user-facing error path today.

---

## 3. Toggling an episode's watched state

**Where it starts:** A checkbox next to an episode title. Clicking it calls
`Watchlist.toggle(episodeId, !episode.watched)`, which calls
`store.markEpisodeWatched(episodeId, watched)`.

**Flow:**

1. **In-flight guard.** `markEpisodeWatched` checks
   `store.pendingEpisodes()[episodeId]`. If a PATCH is already outstanding for
   this episode, the call returns immediately. This prevents double-toggle
   races.
2. The episode id is added to `pendingEpisodes` (a `Record<number, true>`
   bag). The checkbox in the template binds `[disabled]` to this bag, so the
   checkbox visually disables for the duration of the PATCH.
3. The episode's `watched` field is updated optimistically via `updateEntity`.
   The strikethrough and watched-count update right away.
4. `PATCH /api/episodes/{id}` is sent with `{ watched }`. The server returns
   `204 No Content` on success.
5. **On success:** nothing happens — the optimistic state stands. There is no
   reconciliation read of the server's view.
6. **On failure (network or non-2xx):** the optimistic update is reverted by
   patching `watched: !watched` back into the entity.
7. In `finally`, the episode id is removed from `pendingEpisodes` and the
   checkbox re-enables.

**What the UI shows:**

- Watched episodes render with a strikethrough on the title and reduced opacity
  on the title text.
- The show-level `watchedCount` in the card header recomputes automatically
  because the joined `shows` computed depends on `episodesEntities()`.
- The checkbox is disabled for the brief window between click and response.

**Things to know:**

- Because the server returns `204`, the client never sees the canonical state
  after a successful toggle. If something else changed the episode server-side,
  the local view will not pick that up until the next page load.
- Failed toggles roll back silently. The user sees the checkbox flicker back
  with no explanation.

---

## 4. Surfacing orphaned episodes

**Where it starts:** Derived from the data — not a user action. Whenever the
joined view is computed, the store also computes `orphanedEpisodes`: episodes
whose `showId` does not match any known show.

**Flow:**

1. `orphanedEpisodes` (`withComputed`) builds a `Set` of known show ids, then
   filters `episodesEntities()` for episodes whose `showId` is not in that set,
   tagging each with `{ reason: 'unknown-show' }`.
2. The `Watchlist` template checks `store.orphanedEpisodes().length > 0` and,
   if non-empty, renders a yellow warning card listing them.

**Why this exists:**

- The two GETs race. Episodes can land before shows. Until shows resolves, *all*
  episodes are technically orphaned — but the UI only shows the orphan card
  *after* `showsLoading()` flips to `false` (because the section is inside the
  `@else` of the loading gate). So in the typical path, what you see in the
  orphan card is genuine referential drift in the server data, not a transient
  race state.
- The mock layer has a `with-orphans` scenario in `episodes-get.ts` that
  returns episodes pointing at non-existent show ids 999 and 888. That is the
  primary way to exercise this view in the demo.

**Things to know:**

- This is purely a derived view. There is no API call, no action, no mutation.
- Because it depends on both collections, it transitions from "everything is
  orphaned" to "only true orphans remain" as shows loads. With current scenario
  defaults the windows are too short to see, but with a slow shows endpoint it
  is observable.

---

## File map

- `watchlist-store.ts` — single signal store, two entity collections, one
  joined computed read model.
- `watchlist.ts` — the only component. Renders the form, the show cards, the
  episode checkboxes, and the orphan warning.
- `watchlist.routes.ts` — route definition.
- `../../mocks/shows/` and `../../mocks/episodes/` — MSW handlers and YAML
  scenario files. Each endpoint has a default `typical` scenario plus
  alternates (`empty`, `slow`, `server-error`, etc.) selectable via
  `active-scenarios.ts`.

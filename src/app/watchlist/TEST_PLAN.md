# Watchlist — Playwright Test Plan

Companion to `USE_CASES.md`. A rough catalog of end-to-end tests worth writing,
organized by use case. Each test names the MSW scenarios it depends on (per
`/.msw-lens/context.md`) so the "given" is unambiguous.

Tests are tagged:
- **[happy]** — covers the documented happy path
- **[edge]** — covers a real but uncommon flow
- **[gap]** — exercises a scenario where the UX is currently missing or wrong;
  these tests document a known shortcoming and may be written as `test.fail` or
  skipped pending product decisions

A note on scenario activation: msw-lens writes the active scenario to
`src/mocks/active-scenarios.ts`. For Playwright runs, we'll need a way to set
scenarios per test (likely a small test helper that writes the file, or a
fixture that drives the lens CLI). That mechanism is out of scope here — this
doc lists the **what**, not the **how**.

---

## 1. Loading the watchlist

| # | Test | Active scenarios | Tag |
|---|------|------------------|-----|
| 1.1 | Shows skeletons appear on first paint, then resolve to a list of show cards | shows: `typical`, episodes: `typical` | happy |
| 1.2 | Each show card lists its episodes in season/episode order | shows: `typical`, episodes: `typical` | happy |
| 1.3 | Each show card displays correct `watchedCount / total` in its header | shows: `typical`, episodes: `typical` | happy |
| 1.4 | Shows skeleton (3 cards) remains visible until shows GET resolves | shows: `slow`, episodes: `typical` | edge |
| 1.5 | Once shows resolve, per-card episode skeletons appear until episodes GET resolves | shows: `typical`, episodes: `slow` | edge |
| 1.6 | "No episodes yet." appears under each show when episodes list is empty | shows: `typical`, episodes: `empty` | edge |
| 1.7 | Page renders cleanly with zero show cards when shows is empty | shows: `empty`, episodes: `empty` | edge |
| 1.8 | Layout remains usable with a long list of shows | shows: `overloaded`, episodes: `typical` | edge |
| 1.9 | Show card remains readable when a show has many episodes | shows: `typical`, episodes: `overloaded` | edge |
| 1.10 | Shows skeleton never clears when shows GET hangs | shows: `never-resolves`, episodes: `typical` | gap |
| 1.11 | Per-card episode skeletons never clear when episodes GET hangs | shows: `typical`, episodes: `never-resolves` | gap |
| 1.12 | Page silently shows zero shows on shows 500 (no error message) | shows: `server-error`, episodes: `typical` | gap |
| 1.13 | Page silently shows "No episodes yet." on episodes 500 | shows: `typical`, episodes: `server-error` | gap |
| 1.14 | 401 on shows behaves identically to 500 (no auth handling) | shows: `unauthorized`, episodes: `typical` | gap |

---

## 2. Adding a show

| # | Test | Active scenarios | Tag |
|---|------|------------------|-----|
| 2.1 | Add button is disabled until title, year, and creator are all filled | shows POST: `success` | happy |
| 2.2 | Submitting clears the form fields | shows POST: `success` | happy |
| 2.3 | New show appears immediately with `pending` badge and reduced opacity | shows POST: `slow` | happy |
| 2.4 | After server response, pending badge becomes the real `show {id}` chip | shows POST: `success` | happy |
| 2.5 | Pending badge persists for the full duration of a slow POST | shows POST: `slow` | edge |
| 2.6 | Form re-enables immediately after submit (multiple optimistic shows can stack) | shows POST: `slow` | gap |
| 2.7 | Show vanishes silently after a 422 — no error surfaced | shows POST: `validation-error` | gap |
| 2.8 | Show vanishes silently after a 409 — no duplicate-title message | shows POST: `conflict` | gap |
| 2.9 | Show vanishes silently after a 500 — no toast | shows POST: `server-error` | gap |
| 2.10 | Show stays `pending` indefinitely when POST hangs | shows POST: `never-resolves` | gap |
| 2.11 | 401 mid-form behaves identically to 500 | shows POST: `unauthorized` | gap |

**Worth noting in 2.4:** the new show's *position* in the list changes after
reconciliation (temp removed, real entity added at end). A test could pin this
behavior, but pinning a quirk is a smell — flag for product before writing.

---

## 3. Toggling an episode's watched state

| # | Test | Active scenarios | Tag |
|---|------|------------------|-----|
| 3.1 | Clicking an unwatched episode marks it watched (strikethrough applied, count increments) | episodes PATCH: `success` | happy |
| 3.2 | Clicking a watched episode marks it unwatched (strikethrough removed, count decrements) | episodes PATCH: `success` | happy |
| 3.3 | Checkbox is disabled while a PATCH for that episode is in flight | episodes PATCH: `slow` | happy |
| 3.4 | Rapid double-click on the same checkbox does not fire two PATCH requests | episodes PATCH: `slow` | happy |
| 3.5 | Toggling two different episodes in parallel works (independent in-flight flags) | episodes PATCH: `slow` | edge |
| 3.6 | Optimistic flip is visible during the slow window before the 204 arrives | episodes PATCH: `slow` | edge |
| 3.7 | Checkbox flips back when server returns 500 | episodes PATCH: `server-error` | edge |
| 3.8 | Checkbox flips back when server returns 404 | episodes PATCH: `not-found` | gap |
| 3.9 | Checkbox flips back when server returns 422 | episodes PATCH: `validation-error` | gap |
| 3.10 | Checkbox stays in optimistic state forever when PATCH hangs (no rollback timeout) | episodes PATCH: `never-resolves` | gap |
| 3.11 | 401 mid-toggle behaves identically to 500 | episodes PATCH: `unauthorized` | gap |
| 3.12 | No error message is shown to the user on any failure | episodes PATCH: any error scenario | gap |

**Notes:**
- 3.4 is the regression test for the in-flight guard added in `markEpisodeWatched`. Without `slow` PATCH the window is too short to land a second click reliably.
- 3.7–3.9 collapse into "any rejecting status rolls back," but having distinct cases is useful when error-surfacing UX gets added — those tests will then diverge.

---

## 4. Surfacing orphaned episodes

| # | Test | Active scenarios | Tag |
|---|------|------------------|-----|
| 4.1 | Orphan warning card is hidden when every episode's `showId` matches a known show | shows: `typical`, episodes: `typical` | happy |
| 4.2 | Orphan warning card lists episodes whose `showId` is unknown | shows: `typical`, episodes: `with-orphans` | happy |
| 4.3 | Orphan card displays correct count and per-episode metadata (showId, season/episode, title) | shows: `typical`, episodes: `with-orphans` | happy |
| 4.4 | When shows is empty, every episode is listed in the orphan card | shows: `empty`, episodes: `typical` | edge |
| 4.5 | Race condition: with slow shows + fast episodes, orphan card appears briefly then resolves to non-orphans | shows: `slow`, episodes: `typical` | edge |

**Note for 4.5:** this is timing-sensitive and likely flaky. Two options —
(a) write it as a deterministic test by tightening the `slow` delay or adding a
fixed delay scenario, or (b) skip and rely on visual/manual demo. Recommend (a)
only if there's a real product reason to lock the transient behavior.

---

## Cross-cutting / interaction tests

These don't belong to a single use case but exercise behaviors that emerge from
combinations.

| # | Test | Active scenarios | Tag |
|---|------|------------------|-----|
| X.1 | Adding a show then immediately toggling an episode works (no shared state collisions) | shows POST: `success`, episodes PATCH: `success` | happy |
| X.2 | Toggling episodes for an optimistically-added show is not possible (the new show has no episodes yet) — verify no checkboxes render | shows POST: `success`, episodes: `typical` | edge |
| X.3 | Page does not refetch on subsequent in-app navigation back to the route (or does — pin current behavior) | shows: `typical`, episodes: `typical` | edge |
| X.4 | Watched count updates on a show card immediately after toggling one of its episodes | episodes PATCH: `success` | happy |
| X.5 | Episode list within a card stays sorted after toggling (sort order is stable, not affected by `watched`) | episodes PATCH: `success` | happy |

---

## What I'd write first

If the goal is the most coverage for the least Playwright code, prioritize:

1. **1.1, 1.2, 1.3** — proves the joined view works end-to-end. Without these, no other test means much.
2. **2.3 / 2.4** — proves the optimistic add flow. The pending badge is the most visible piece of UX in the app.
3. **3.1, 3.3, 3.4** — proves the toggle works *and* validates the in-flight guard that was just added.
4. **4.2** — proves orphan rendering, which is the most novel piece of state in the app.
5. **3.7** — proves rollback works for at least one error case. The other error scenarios can be added once an error-surfacing UX exists to test against.

Everything tagged `gap` is worth writing as `test.fail` or `test.skip` with a
comment — they're not test failures, they're product decisions waiting to be
made. Tracking them as skipped tests keeps them visible.

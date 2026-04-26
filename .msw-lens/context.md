# msw-lens — project context
generated: 2026-04-26T14:46:17.217Z

> Drop this file into any LLM conversation for instant context about what
> is mocked in this project, what scenarios exist, and what is currently active.

## Active scenarios

| endpoint | method | active scenario |
|----------|--------|-----------------|
| `/api/shows` | GET | `typical` |
| `/api/shows` | POST | `success` |
| `/api/episodes/:id` | PATCH | `slow` |
| `/api/episodes` | GET | `typical` |

## Scenario details

### GET `/api/shows`
manifest: `src/mocks/shows/shows-get.yaml`
> Returns the list of shows the user is tracking. This is the load gate — `showsLoading` flips off when this resolves, replacing the skeleton cards with the joined view.

- **typical** ✓ **(active)** — Tests the joined view rendering with a handful of shows, each with its episode list nested underneath.
- **empty** — Tests that the page renders cleanly with no shows. If episodes have already loaded, this also forces every episode into the orphaned-episodes section.
- **overloaded** — Tests vertical scroll and card density when the list grows past what the layout was designed for.
- **slow** *(delay: real)* — Tests the showsLoading skeleton (three skeleton cards) staying visible while the user waits. Combined with a fast episodes response, this is the demo's race-condition setup — orphans appear first, then resolve.
- **never-resolves** *(delay: infinite)* — Tests the stuck-loading UI — skeletons never clear. Useful for demoing how the joined view depends on `showsLoading` flipping.
- **server-error** *(500)* — Tests that the page renders with no shows visible and no error message — the store's try/finally swallows the error. Surfaces the missing error-state UX.
- **unauthorized** *(401)* — Tests behavior when the session has expired before the initial load. Currently no auth guard is in scope, so behavior matches server-error.

sourceHints:
- `src/app/watchlist/watchlist-store.ts`
- `src/app/watchlist/watchlist.ts`

### POST `/api/shows`
manifest: `src/mocks/shows/shows-create.yaml`
> Creates a new show. The store does an optimistic add with a temporary negative id and a "pending" badge, then swaps the temp entity for the server response.

- **success** ✓ **(active)** *(201)* — Tests the optimistic flow end-to-end — pending badge appears, then the temp entity is swapped for the real one with a real id.
- **slow** *(delay: real)* — Tests how long the "pending" badge sticks around while the request is in flight. Also exposes that the form re-enables immediately, so multiple optimistic shows can pile up.
- **never-resolves** *(delay: infinite)* — Tests the failure mode where the optimistic show stays "pending" forever — the temp entity never gets swapped or removed.
- **validation-error** *(422)* — Tests rollback when the server rejects the input. Currently the store just removes the temp entity with no error surfaced — the user sees their show vanish with no explanation.
- **conflict** *(409)* — Tests duplicate-title handling. Same silent-rollback gap as validation-error — useful for arguing the store should expose an error signal.
- **server-error** *(500)* — Tests optimistic rollback on a generic 500 — the show appears, then disappears, with no toast.
- **unauthorized** *(401)* — Tests behavior when the session expires mid-form. No auth handling is in scope, so it currently looks identical to server-error.

sourceHints:
- `src/app/watchlist/watchlist-store.ts`
- `src/app/watchlist/watchlist.ts`

### PATCH `/api/episodes/:id`
manifest: `src/mocks/episodes/episodes-patch.yaml`
> Updates an episode's `watched` flag. The store applies the change optimistically before the request, then rolls it back if the server rejects.

- **success** *(204)* — Tests the optimistic toggle — the checkbox flips, watched count updates, and the request returns 204.
- **slow** ✓ **(active)** *(204, delay: real)* — Tests the visible window where the checkbox is in its optimistic state but the server hasn't confirmed. Useful for arguing the checkbox should disable during in-flight patches.
- **never-resolves** *(delay: infinite)* — Tests the case where the toggle locks in optimistically and the request never settles. The store has no timeout — the rollback never fires.
- **not-found** *(404)* — Tests rollback when the episode no longer exists server-side — the checkbox flips back with no error message.
- **validation-error** *(422)* — Tests rollback when the server rejects the new value (e.g. cannot mark unaired episode as watched). Same silent-rollback gap as not-found.
- **server-error** *(500)* — Tests rollback on a generic 500 — checkbox flips back, no toast.
- **unauthorized** *(401)* — Tests behavior when the session expires mid-toggle. No auth handling is in scope, so it currently looks identical to server-error.

sourceHints:
- `src/app/watchlist/watchlist-store.ts`
- `src/app/watchlist/watchlist.ts`

### GET `/api/episodes`
manifest: `src/mocks/episodes/episodes-get.yaml`
> Returns every episode across every show as a flat list. The store joins these with shows by `showId`; episodes whose `showId` is not in the loaded shows collection are surfaced as "orphaned episodes".

- **typical** ✓ **(active)** — Tests the joined view rendering — each show card shows its sorted episode list with watched counts.
- **empty** — Tests the per-show "No episodes yet." line under every show card.
- **with-orphans** — Tests the orphaned-episodes warning card — episodes reference showIds that are not in the shows collection. This is the headline demo for the joined-view race condition.
- **overloaded** *(delay: real)* — Tests vertical density inside a show card when a show has many episodes (multiple seasons).
- **slow** *(delay: real)* — Tests the per-card episodes skeleton (two skeleton lines inside each show card) while shows are already loaded.
- **never-resolves** *(delay: infinite)* — Tests the stuck per-card episodes skeleton — episodes never arrive, but shows render.
- **server-error** *(500)* — Tests that show cards render with "No episodes yet." and no error banner — the store's try/finally hides the failure.
- **unauthorized** *(401)* — Tests behavior when the session has expired before initial load. No auth guard is in scope, so behavior matches server-error.

sourceHints:
- `src/app/watchlist/watchlist-store.ts`
- `src/app/watchlist/watchlist.ts`

---

## How msw-lens works

msw-lens reads scenario manifests — YAML files co-located with MSW handlers under
`src/mocks/`. The active selection writes to two tool-owned files:

- `src/mocks/active-scenarios.ts` — which scenario is active per endpoint
- `src/mocks/bypassed-endpoints.ts` — endpoints that bypass MSW entirely (pass through to the real API)

Vite HMR picks up file changes immediately. No browser refresh needed.

These files are **tool-owned**. Do not edit them manually; msw-lens regenerates them on every run.

**Bypass requires** MSW worker started with `onUnhandledRequest: 'bypass'` —
otherwise unhandled requests will warn or error instead of passing through.

**Commands:**
- `npm run lens` — interactive scenario switcher (single run)
- `npm run lens:watch` — stay in the switcher, Ctrl+C to exit
- `npm run lens:context -- <component.ts>` — generate a prompt for an LLM

Manifests live alongside handlers: `auth/user.yaml` next to `auth/user.ts`.

---

## Manifest format

```yaml
endpoint: /api/resource/   # MUST match the handler's ENDPOINT constant exactly
method: GET
shape: document            # document | collection — determines scenario vocabulary
description: What this endpoint returns

responseType:              # the success-response type
  name: TypeScriptTypeName
  path: relative/path/to/types.ts   # path relative to where you run `lens:context`

errorType:                 # optional — 4xx/5xx response shape (e.g. RFC 9457 ProblemDetails)
  name: ProblemDetails
  path: relative/path/to/types.ts

context:
  sourceHints:             # paths to files that consume this endpoint
    - path/to/store.ts     # LLM reads these directly — provide pointers, not summaries
    - path/to/component.ts
  hints:                   # optional — free-form annotations the code doesn't make obvious
    - "401 always redirects to /login via a route guard"
    - "quantity must be between 1 and 99"

scenarios:
  scenario-name:
    description: What UI behavior this tests (not what the data looks like)
    active: true           # at most one scenario per manifest — marks the default
    httpStatus: 401        # optional — omit for 200
    delay: real            # optional — 'real', 'infinite', or integer-string ms ('2000')
```

Four things are non-negotiable:

1. **`endpoint` MUST match the handler's `ENDPOINT` constant exactly, and both must match what the source actually calls.** If the source uses an absolute URL (e.g. `fetch('https://api.example.com/posts')`), use that absolute URL as both `endpoint` and `ENDPOINT` — MSW intercepts absolute URLs directly. Do not modify the source. The switcher writes keys to `active-scenarios.ts` as `METHOD endpoint` (e.g. `GET /api/cart`); the handler reads keys in the same format. A mismatch is silent — the handler falls through to its default case forever and the switcher appears to do nothing.

2. **`shape` is `document` or `collection` (literal values) for GET endpoints. Omit `shape` for mutations** (POST/PUT/PATCH/DELETE) — the method itself drives the archetype vocabulary.

3. **At most one scenario has `active: true`** — and you should always specify one. The fallback (first scenario in declaration order) reorders silently when the manifest is edited.

4. **`delay` is one of:** `real` (realistic latency), `infinite` (never resolves — tests timeout UI), or an integer-string of milliseconds (`"2000"`).


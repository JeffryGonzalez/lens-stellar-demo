# msw-lens — project context
generated: 2026-04-25T20:24:09.732Z

> Drop this file into any LLM conversation for instant context about what
> is mocked in this project, what scenarios exist, and what is currently active.

## Active scenarios

| endpoint | method | active scenario |
|----------|--------|-----------------|
| `https://jsonplaceholder.typicode.com/users` | GET | `typical` |
| `/api/shows` | GET | `typical` |
| `/api/shows` | POST | `created` |
| `https://jsonplaceholder.typicode.com/posts` | GET | `typical` |
| `/api/episodes/:id` | PATCH | `success` |
| `/api/episodes` | GET | `typical` |
| `https://jsonplaceholder.typicode.com/comments` | GET | `overloaded` |

## Scenario details

### GET `https://jsonplaceholder.typicode.com/users`
manifest: `src/mocks/users/users.yaml`
> Forum users list — populates the Users page table.

- **typical** ✓ **(active)** — Tests the default render — table with a handful of users across multiple companies and cities.
- **empty** — Tests empty-state rendering — currently shows the "Users" heading and an empty table body (no @empty branch).
- **slow** *(delay: real)* — Tests perceived loading behavior — store flips isLoading correctly but the template never reads it, so the page stays blank during the wait.
- **server-error** *(500)* — Tests 5xx handling — fetch chain rejects silently, isLoading remains true, and the table stays empty with no error surface.
- **unauthorized** *(401)* — Tests 401 handling — currently behaves the same as server-error since there is no auth-aware code path.
- **missing-nested** — Tests how the row renders when a user is missing the company or address sub-object — likely crashes the row given the unguarded dotted access.
- **malformed-data** — Tests how the table handles users missing top-level fields like name, username, or email — exercises whether the cells display "undefined" or break the mailto link.

sourceHints:
- `src/app/forum/users/users-store.ts`
- `src/app/forum/users/users.ts`

### GET `/api/shows`
manifest: `src/mocks/shows/shows-list.yaml`
> Watchlist shows — populates the watchlist page with one card per show.

- **typical** ✓ **(active)** — Tests the default render — four shows with creators and years populated.
- **slow** *(delay: real)* — Tests the skeleton state and the race condition with episodes — hold shows back so episodes lands first; orphaned-episodes section appears, then resolves.
- **empty** — Tests the empty watchlist — page renders with the "Add a show" form and nothing else.
- **server-error** *(500)* — Tests 5xx handling — shows fetch fails. Currently the page exits its skeleton state and renders empty (no error UI yet).

sourceHints:
- `src/app/watchlist/watchlist-store.ts`
- `src/app/watchlist/watchlist.ts`

### POST `/api/shows`
manifest: `src/mocks/shows/shows-create.yaml`
> Creates a new show. Returns the created entity with a server-assigned id.

- **created** ✓ **(active)** *(201)* — Tests the happy path — server assigns a new id, store replaces the optimistic entity with the confirmed one.
- **slow** *(201, delay: real)* — Tests the optimistic UI — show appears with a "pending" badge for several seconds before the server confirms, demonstrating the optimistic update in Stellar.
- **server-error** *(500)* — Tests rollback — server fails, the temporary show is removed from the list. No error message is surfaced (yet).
- **validation-error** *(422)* — Tests field-level validation — server rejects the input. Currently the store treats this the same as any other failure (rolls back, no message).

sourceHints:
- `src/app/watchlist/watchlist-store.ts`

### GET `https://jsonplaceholder.typicode.com/posts`
manifest: `src/mocks/posts/posts.yaml`
> Forum posts list — populates the Posts page card grid.

- **typical** ✓ **(active)** — Tests the default render — card grid with a handful of posts across multiple authors.
- **empty** — Tests empty-state rendering — currently shows the "Posts" heading with a blank grid (no @empty branch).
- **slow** *(delay: real)* — Tests perceived loading behavior — currently shows a blank grid until the response lands.
- **server-error** *(500)* — Tests 5xx handling — currently the fetch chain rejects silently and the grid stays empty with no error surface.
- **unauthorized** *(401)* — Tests 401 handling — currently behaves the same as server-error since there is no auth-aware code path.
- **malformed-data** — Tests how the page renders posts with missing title or body fields — exercises whether the template displays "undefined", crashes, or skips them.

sourceHints:
- `src/app/forum/posts/posts-store.ts`
- `src/app/forum/posts/posts.ts`

### PATCH `/api/episodes/:id`
manifest: `src/mocks/episodes/episodes-update.yaml`
> Toggles an episode's watched state. Returns the updated entity.

- **success** ✓ **(active)** — Tests the happy path — checkbox flips immediately, server confirms.
- **slow** *(delay: real)* — Tests the optimistic UI — checkbox flips, several seconds later the server confirms. Demonstrates the optimistic write in Stellar.
- **server-error** *(500)* — Tests rollback — checkbox flips optimistically, then flips back when the server fails.

sourceHints:
- `src/app/watchlist/watchlist-store.ts`

### GET `/api/episodes`
manifest: `src/mocks/episodes/episodes-list.yaml`
> Watchlist episodes — joined under shows by showId in the page's computed view.

- **typical** ✓ **(active)** — Tests the default render — episodes for all four shows, with a representative mix of watched/unwatched.
- **slow** *(delay: real)* — Tests progressive enhancement — shows render first, then episode lists swap from skeleton to content as this lands.
- **empty** — Tests the no-episodes state per show — shows render but each says "No episodes yet."
- **server-error** *(500)* — Tests 5xx handling — episodes fail to load. Shows still render; episode lists stay in skeleton until episodesLoading flips false (which only the finally block does).

sourceHints:
- `src/app/watchlist/watchlist-store.ts`
- `src/app/watchlist/watchlist.ts`

### GET `https://jsonplaceholder.typicode.com/comments`
manifest: `src/mocks/comments/comments.yaml`
> Forum comments list — populates the Comments page list view.

- **typical** — Tests the default render — list with a handful of comments across multiple posts.
- **empty** — Tests empty-state rendering — currently shows the "Comments" heading with an empty list (no @empty branch).
- **slow** *(delay: real)* — Tests perceived loading behavior — store flips isLoading correctly but the template never reads it, so the page stays blank during the wait.
- **server-error** *(500)* — Tests 5xx handling — fetch chain rejects silently, isLoading remains true, list stays empty with no error surface.
- **unauthorized** *(401)* — Tests 401 handling — currently behaves the same as server-error since there is no auth-aware code path.
- **empty-email** — Tests the avatar crash path — includes comments with empty or missing email. The first-letter access throws and Angular's change detection swallows it ungracefully.
- **malformed-data** — Tests how the row handles comments missing name, body, or postId — exercises whether the cells display "undefined" or render emptily.
- **overloaded** ✓ **(active)** — Tests the long-list path — many more comments than the UI was sized for. Validates scroll, change-detection cost, and whether the flat <ul> needs virtualization.

sourceHints:
- `src/app/forum/comments/comments-store.ts`
- `src/app/forum/comments/comments.ts`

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


# msw-lens — project context
generated: 2026-04-25T18:34:41.859Z

> Drop this file into any LLM conversation for instant context about what
> is mocked in this project, what scenarios exist, and what is currently active.

## Active scenarios

| endpoint | method | active scenario |
|----------|--------|-----------------|
| `https://jsonplaceholder.typicode.com/users` | GET | `typical` |
| `https://jsonplaceholder.typicode.com/posts` | GET | `typical` |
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

### GET `https://jsonplaceholder.typicode.com/posts`
manifest: `src/mocks/posts/posts.yaml`
> Forum posts list — populates the Posts page card grid.

- **typical** ✓ **(active)** — Tests the default render — card grid with a handful of posts across multiple authors.
- **large** — I want to introduce pagination if the response has more than 20 posts, but this scenario tests how the page handles a large number of posts before that feature is implemented.
- **empty** — Tests empty-state rendering — currently shows the "Posts" heading with a blank grid (no @empty branch).
- **slow** *(delay: real)* — Tests perceived loading behavior — currently shows a blank grid until the response lands.
- **server-error** *(500)* — Tests 5xx handling — currently the fetch chain rejects silently and the grid stays empty with no error surface.
- **unauthorized** *(401)* — Tests 401 handling — currently behaves the same as server-error since there is no auth-aware code path.
- **malformed-data** — Tests how the page renders posts with missing title or body fields — exercises whether the template displays "undefined", crashes, or skips them.

sourceHints:
- `src/app/forum/posts/posts-store.ts`
- `src/app/forum/posts/posts.ts`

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
`src/mocks/` — and writes the active selection to `src/mocks/active-scenarios.ts`.
Vite HMR picks up that file change immediately. No browser refresh needed.

`active-scenarios.ts` is **tool-owned**. Do not edit it manually; msw-lens regenerates it
on every run.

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

1. **`endpoint` MUST match the handler's `ENDPOINT` constant exactly.** The switcher writes keys to `active-scenarios.ts` as `METHOD endpoint` (e.g. `GET /api/cart`); the handler reads keys in the same format. A mismatch is silent — the handler falls through to its default case forever and the switcher appears to do nothing.

2. **`shape` is `document` or `collection` — literal values.** It determines which scenario archetypes apply (single-item vs list).

3. **At most one scenario has `active: true`** — and you should always specify one. The fallback (first scenario in declaration order) reorders silently when the manifest is edited.

4. **`delay` is one of:** `real` (realistic latency), `infinite` (never resolves — tests timeout UI), or an integer-string of milliseconds (`"2000"`).


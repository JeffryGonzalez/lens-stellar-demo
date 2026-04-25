# msw-lens context
generated: 2026-04-25T18:09:38.746Z
entry: src/app/forum/users/users.ts

---

## The ask

I'm working on the `Users` component in a web application and want to
create MSW mock scenarios for the endpoints it depends on.

Based on the source files below, please:

1. Identify the HTTP endpoints this component reaches — through its hooks, stores, services, or direct fetch/http calls
2. For each endpoint, generate a `.yaml` manifest in msw-lens format (see "Manifest pattern" below)
3. For each endpoint, also generate a handler stub (`.ts`) with a switch statement
   over the scenario names (see "Handler pattern" below)
4. Register the new handler in `handlers.ts` — match the import pattern shown above
5. For each scenario, cover: happy path, empty/null states, error conditions
   (with appropriate HTTP status codes), slow/timeout, and any edge cases the
   **response type shape** suggests I haven't anticipated

**On scenario descriptions:** say what UI behavior it tests, not what the data
looks like. Not: "Returns an empty items array." Instead: "Tests that the empty
cart message appears and the checkout button disables."

Follow the canonical Manifest pattern in the "About msw-lens" section below. If you
notice anything in the component or its markup that suggests a scenario I should
consider but haven't asked about — flag it.

If the provided files are incomplete — init methods with no visible call site,
protected routes with no guard in scope, dependencies that seem to come from
outside what was crawled — **list your assumptions explicitly** rather than
silently filling the gaps.

---

## Source files

### users.ts
`src/app/forum/users/users.ts`
```typescript
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { usersStore } from './users-store';

@Component({
  selector: 'app-users',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-2xl font-bold">Users</h2>
      </div>
      <div class="overflow-x-auto bg-base-100 rounded-box shadow-sm">
        <table class="table table-zebra">
          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Username</th>
              <th>Email</th>
              <th>Company</th>
              <th>City</th>
            </tr>
          </thead>
          <tbody>
            @for (user of store.users(); track user.id) {
              <tr class="hover:bg-base-200">
                <th>{{ user.id }}</th>
                <td>{{ user.name }}</td>
                <td><span class="badge badge-ghost">{{ '@' + user.username }}</span></td>
                <td><a class="link link-primary" [href]="'mailto:' + user.email">{{ user.email }}</a></td>
                <td>{{ user.company.name }}</td>
                <td>{{ user.address.city }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class Users {
  protected readonly store = inject(usersStore);
}
```

### users-store.ts
`src/app/forum/users/users-store.ts`
```typescript
import { computed } from '@angular/core';
import { withStellarDevtools } from '@hypertheory-labs/stellar-ng-devtools';
import { patchState, signalStore, withComputed, withHooks, withMethods, withState } from '@ngrx/signals';
import { setEntities, withEntities } from '@ngrx/signals/entities';

export type User = {
  id: number;
  name: string;
  username: string;
  email: string;
  phone: string;
  website: string;
  company: { name: string; catchPhrase: string; bs: string };
  address: {
    street: string;
    suite: string;
    city: string;
    zipcode: string;
    geo: { lat: string; lng: string };
  };
};

export const usersStore = signalStore(
  withStellarDevtools('Users Store', {
    description: 'Manages forum users. Each user authors posts in the Posts Store.',
    sourceHint: 'src/app/forum/users/users-store.ts',
  }),
  withState({
    isLoading: true,
  }),
  withEntities<User>(),
  withMethods((state) => {
    return {
        _load: async () => fetch('https://jsonplaceholder.typicode.com/users')
          .then(res => res.json())
          .then((users: User[]) => patchState(state, setEntities(users)))
    }
  }),
  withComputed(state => {
    return {
        users: computed(() => state.entities() || [])
    }
  }),
  withHooks({
    onInit(store) {
        store._load().then(() => patchState(store, { isLoading: false }));
    },
  })

);
```

---

## Handler registration

### handlers.ts
`src/mocks/handlers.ts`
```typescript
import { HttpHandler } from 'msw';
import postsHandler from './posts/posts';

export const handlers: HttpHandler[] = [
  ...postsHandler,
];
```

---

## Existing manifests + handlers (pattern reference)

### posts.yaml
`src/mocks/posts/posts.yaml`
```yaml
endpoint: https://jsonplaceholder.typicode.com/posts
method: GET
shape: collection
description: Forum posts list — populates the Posts page card grid.

responseType:
  name: Post[]
  path: src/app/forum/posts/posts-store.ts

context:
  sourceHints:
    - src/app/forum/posts/posts-store.ts
    - src/app/forum/posts/posts.ts
  hints:
    - "Source uses fetch() with no res.ok check. Non-2xx responses still try to JSON-parse the body, so error scenarios may surface as silent promise rejections or setEntities with garbage."
    - "Template has no @empty, no loading state, no error UI — empty/slow/server-error are not visually distinguishable from typical until the component grows those states."

scenarios:
  typical:
    description: Tests the default render — card grid with a handful of posts across multiple authors.
    active: true

  empty:
    description: Tests empty-state rendering — currently shows the "Posts" heading with a blank grid (no @empty branch).

  slow:
    description: Tests perceived loading behavior — currently shows a blank grid until the response lands.
    delay: real

  server-error:
    description: Tests 5xx handling — currently the fetch chain rejects silently and the grid stays empty with no error surface.
    httpStatus: 500

  unauthorized:
    description: Tests 401 handling — currently behaves the same as server-error since there is no auth-aware code path.
    httpStatus: 401

  malformed-data:
    description: Tests how the page renders posts with missing title or body fields — exercises whether the template displays "undefined", crashes, or skips them.
```

### posts.ts
`src/mocks/posts/posts.ts`
```typescript
import { http, HttpHandler, HttpResponse, delay } from 'msw';
import activeScenarios from '../active-scenarios';

const ENDPOINT = 'https://jsonplaceholder.typicode.com/posts';

const typicalPosts = [
  { id: 1, userId: 1, title: 'Welcome to the forum', body: 'First post.\nFeel free to introduce yourself.' },
  { id: 2, userId: 1, title: 'Posting guidelines', body: 'Be kind. No cross-posting. Keep it on-topic.' },
  { id: 3, userId: 2, title: 'Question about Angular signals', body: 'Anyone tried httpResource for read-only data?' },
  { id: 4, userId: 2, title: 'Re: signals', body: 'Works well for GETs. Mutation story is still evolving.' },
  { id: 5, userId: 3, title: 'Off-topic: weekend plans', body: 'Going hiking Saturday. DM if you want to join.' },
];

const malformedPosts = [
  { id: 1, userId: 1, title: 'Has both fields', body: 'Normal post.' },
  { id: 2, userId: 1, body: 'Missing title' },
  { id: 3, userId: 1, title: 'Missing body' },
] as unknown[];

export default [
  http.get(ENDPOINT, async () => {
    const scenario = activeScenarios[`GET ${ENDPOINT}`] ?? 'typical';

    switch (scenario) {
      case 'empty':
        return HttpResponse.json([]);
      case 'slow':
        await delay('real');
        return HttpResponse.json(typicalPosts);
      case 'server-error':
        return new HttpResponse(null, { status: 500 });
      case 'unauthorized':
        return new HttpResponse(null, { status: 401 });
      case 'malformed-data':
        return HttpResponse.json(malformedPosts);
      case 'typical':
      default:
        return HttpResponse.json(typicalPosts);
    }
  }),
] as HttpHandler[];
```

---

## About msw-lens

msw-lens manages MSW scenario switching for web development. Manifests live
alongside handlers under `src/mocks/`. The active scenario is written to
`src/mocks/active-scenarios.ts` — Vite HMR picks it up immediately.

`active-scenarios.ts` is tool-owned. Do not include instructions to edit it manually.

### Manifest pattern (match this exactly)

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


### Handler pattern (match this exactly)

Every handler follows the shape below. Three things are non-negotiable:

1. **Default-import** `activeScenarios` — the file uses `export default`, not a named export.
2. **Key lookup uses `` `METHOD ${ENDPOINT}` ``** — the switcher writes keys in that format. Missing the method prefix means the switcher has no effect and the handler silently falls through to the default case.
3. **Default-export the handler array** as `HttpHandler[]` — `handlers.ts` aggregates by importing each as a default and spreading.

```typescript
import { http, HttpHandler, HttpResponse, delay } from 'msw';
import activeScenarios from '../active-scenarios';

const ENDPOINT = '/api/cart';

export default [
  http.get(ENDPOINT, async () => {
    const scenario = activeScenarios[`GET ${ENDPOINT}`] ?? 'typical';

    switch (scenario) {
      case 'empty':
        return HttpResponse.json({ items: [], total: 0 });
      case 'unauthorized':
        return new HttpResponse(null, { status: 401 });
      case 'server-error':
        return new HttpResponse(null, { status: 500 });
      case 'slow':
        await delay('real');
        return HttpResponse.json(typicalResponse);
      case 'typical':
      default:
        return HttpResponse.json(typicalResponse);
    }
  }),
] as HttpHandler[];
```

Register in `handlers.ts`:

```typescript
import { HttpHandler } from 'msw';
import cartHandler from './cart/cart';

export const handlers: HttpHandler[] = [
  ...cartHandler,
];
```

Scenario archetypes to consider:

**Document endpoints** (single item responses):
- `happy-path` — successful response with typical data
- `not-found` — 404, resource doesn't exist
- `unauthorized` — 401, tests auth guards and login redirect
- `server-error` — 500, tests error boundary or fallback UI
- `slow` — MSW delay('real'), tests loading/skeleton states
- `malformed-data` — response missing optional fields or with unexpected nulls

**Collection endpoints** (array/list responses):
- `typical` — N items, normal case
- `empty` — zero items, tests empty-state UI
- `overloaded` — far more items than the UI was designed for (tests pagination, overflow)
- `slow` — tests loading skeleton
- `unauthorized` — 401
- `server-error` — 500

**Mutation endpoints** (POST / PUT / PATCH / DELETE):
- `success` / `created` — 201/202/204, happy path; tests UI confirmation, redirect, or form reset
- `validation-error` — 400/422, field-level ProblemDetails; tests whether error messages surface per-field or as a summary
- `conflict` — 409, duplicate or constraint violation; tests whether the UI surfaces a meaningful message
- `unauthorized` — 401, session expired mid-form; tests redirect or inline session error
- `forbidden` — 403, insufficient role; tests whether the UI blocks submission or shows an access error
- `server-error` — 500; tests whether the form retains input and shows a recoverable error message
- `slow` — MSW delay('real'); tests whether the submit button shows a pending/disabled state during submission
